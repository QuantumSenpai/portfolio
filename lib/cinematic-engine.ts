import {
  AmbientLight, AnimationAction, AnimationMixer, BufferAttribute, BufferGeometry,
  Color, DirectionalLight, DoubleSide, Euler, Mesh, OrthographicCamera, Points, Scene, SkinnedMesh,
  ShaderMaterial, Texture, Vector2, Vector3, Vector4, WebGLRenderer,
  type Material, type Object3D,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { dustFragment, dustVertex, mistFragment, mistVertex } from "./portal-shaders";
import { blend, ramp, smooth, through, unit } from "./cinematic-timeline";

const tiers = [
  { name: "high", pixels: 700_000, ratio: 1.15, interval: 15.7, dust: 62, detail: 1 },
  { name: "balanced", pixels: 425_000, ratio: .85, interval: 21.2, dust: 42, detail: 1 },
  { name: "low", pixels: 240_000, ratio: .67, interval: 30, dust: 24, detail: 0 },
] as const;

export type Shot = {
  stage: "arrival" | "return";
  progress: number;
  time: number;
  wind: number;
  px: number;
  py: number;
  frameGap: number;
};

export async function createCinematicEngine(onLoss: () => void, signal: AbortSignal) {
  const gltf = await new GLTFLoader().loadAsync("/cinematic/wayfarer.glb");
  const actor = gltf.scene;
  const foundStone = actor.getObjectByName("Finale_basalt") ?? actor.getObjectByName("Finale basalt");
  if (!foundStone) throw new Error("The finale stone is missing from the cinematic GLB.");
  const stone: Object3D = foundStone;
  stone.removeFromParent();

  const geometry = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  const textures = new Set<Texture>();
  function track(node: Object3D) {
    if (!(node instanceof Mesh)) return;
    geometry.add(node.geometry);
    for (const material of (Array.isArray(node.material) ? node.material : [node.material])) {
      materials.add(material);
      for (const value of Object.values(material)) if (value instanceof Texture) textures.add(value);
    }
  }
  actor.traverse(track);
  stone.traverse(track);
  function disposeAssets() {
    geometry.forEach((item) => item.dispose());
    materials.forEach((item) => item.dispose());
    textures.forEach((item) => item.dispose());
  }

  let renderer: WebGLRenderer;
  try {
    if (signal.aborted) { disposeAssets(); return null; }
    renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
  } catch {
    disposeAssets();
    return null;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  const canvas = renderer.domElement;
  canvas.className = "portal-canvas cinematic-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const onContextLost = (event: Event) => {
    event.preventDefault();
    onLoss();
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  const scene = new Scene();
  const camera = new OrthographicCamera(0, 1, 0, -1, .1, 4096);
  camera.position.z = 1800;
  scene.add(actor, stone);
  const fill = new AmbientLight(0x57728d, 1.6);
  const rim = new DirectionalLight(0xa3d5ff, 3.7);
  const flank = new DirectionalLight(0x6e91ad, .88);
  rim.position.set(600, 800, -900);
  flank.position.set(-300, 400, 370);
  scene.add(fill, rim, flank);

  const mixer = new AnimationMixer(actor);
  const clips = new Map<string, AnimationAction>();
  for (const clip of gltf.animations) {
    const action = mixer.clipAction(clip).play();
    action.paused = true;
    action.weight = 0;
    clips.set(clip.name, action);
  }

  const planted = new Vector3(0, .42, -.08);
  const blade = actor.getObjectByName("Tapered_curved_blade");
  const kneelClip = clips.get("Kneel");
  if (blade instanceof SkinnedMesh && kneelClip) {
    kneelClip.time = kneelClip.getClip().duration - .0005;
    kneelClip.weight = 1;
    mixer.update(0);
    actor.updateMatrixWorld(true);
    const vertices = blade.geometry.getAttribute("position");
    let tip = 0;
    for (let i=1; i<vertices.count; i++) if (vertices.getY(i) < vertices.getY(tip)) tip = i;
    planted.fromBufferAttribute(vertices,tip);
    blade.applyBoneTransform(tip,planted);
    blade.localToWorld(planted);
    planted.applyEuler(new Euler(-.12,4.82,0));
    kneelClip.weight = 0;
  }

  const shade = new Scene();
  const view = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
  view.position.z = 1;
  const shared = {
    uViewport: { value: new Vector2() }, uImage: { value: new Vector4() },
    uTime: { value: 0 }, uPointer: { value: new Vector2() }, uWind: { value: 0 },
    uStorm: { value: 0 }, uCalm: { value: 0 }, uWindShift: { value: 0 },
    uStone: { value: new Vector2() }, uImpact: { value: 0 },
  };
  const mistGeo = new BufferGeometry();
  mistGeo.setAttribute("position", new BufferAttribute(new Float32Array([-1,-1,0, 3,-1,0, -1,3,0]), 3));
  mistGeo.setAttribute("aPosition", new BufferAttribute(new Float32Array([-1,-1, 3,-1, -1,3]), 2));
  const mist = new ShaderMaterial({
    uniforms: { ...shared, uResolution: { value: new Vector2() }, uDetail: { value: 1 } },
    vertexShader: mistVertex, fragmentShader: mistFragment, transparent: true, depthTest: false, depthWrite: false,
  });
  const mistPlane = new Mesh(mistGeo, mist);
  mistPlane.frustumCulled = false;
  shade.add(mistPlane);
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute("position", new BufferAttribute(new Float32Array(tiers[0].dust * 3), 3));
  dustGeo.setAttribute("aSeed", new BufferAttribute(Float32Array.from({ length: tiers[0].dust }, (_, i) => i), 1));
  const dust = new ShaderMaterial({
    uniforms: { ...shared, uPixelRatio: { value: 1 } },
    vertexShader: dustVertex, fragmentShader: dustFragment, transparent: true, depthTest: false, depthWrite: false,
  });
  const points = new Points(dustGeo, dust);
  points.frustumCulled = false;
  points.renderOrder = 1;
  shade.add(points);

  // A contact shadow softens the join between the rig and photographed ground.
  const shadowGeo = new BufferGeometry();
  shadowGeo.setAttribute("position", new BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0]), 3));
  const shadowMaterial = new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide,
    vertexShader: "varying vec2 vPoint; void main(){vPoint=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader: "varying vec2 vPoint; void main(){float d=dot(vPoint,vPoint);gl_FragColor=vec4(0.0,0.011,0.02,0.64*(1.0-smoothstep(0.06,1.0,d)));}",
  });
  const shadow = new Mesh(shadowGeo, shadowMaterial);
  shadow.renderOrder = -1;
  scene.add(shadow);

  const bright = new Color(0xb5ddff);
  const dim = new Color(0x789bbd);
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  let level = fine ? ((navigator.hardwareConcurrency || 4) >= 8 ? 0 : 1) : 2;
  let width = 0, height = 0, ratio = 1, interval = 0, average = 16.7, sampleCount = 0;
  let windShift = 0, windTime = 0;
  let stage: HTMLElement | null = null;
  let plate: HTMLElement | null = null;

  function resize(w: number, h: number) {
    if (!renderer || (w === width && h === height)) return;
    width = Math.max(w, 1);
    height = Math.max(h, 1);
    const tier = tiers[level];
    ratio = Math.min(devicePixelRatio || 1, tier.ratio, Math.sqrt(tier.pixels / (width*height)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.right = width;
    camera.bottom = -height;
    camera.updateProjectionMatrix();
    shared.uViewport.value.set(width, height);
    mist.uniforms.uResolution.value.set(canvas.width, canvas.height);
    mist.uniforms.uDetail.value = tier.detail;
    dust.uniforms.uPixelRatio.value = ratio;
    canvas.dataset.quality = tier.name;
  }

  function attach(next: HTMLElement | null, w = 0, h = 0) {
    if (next !== stage) {
      stage?.removeAttribute("data-live");
      canvas.remove();
      stage = next;
      plate = stage?.querySelector<HTMLElement>(".cinematic-plate") ?? null;
      stage?.querySelector(".cinematic-layer")?.append(canvas);
      if (stage) stage.dataset.live = "true";
    }
    if (stage) resize(w, h);
    canvas.dataset.running = String(Boolean(stage));
  }

  function action(name: string, cycle: number, weight: number, normalized = false) {
    const clip = clips.get(name);
    if (!clip || weight <= .001) return;
    const length = clip.getClip().duration;
    clip.time = normalized ? unit(cycle) * length : ((cycle % length) + length) % length;
    clip.weight = weight;
  }

  function paint(shot: Shot) {
    if (!stage || !plate || !renderer) return;
    const { progress: p, stage: act, wind, time, frameGap } = shot;
    const closing = act === "return";
    if (frameGap > 0) {
      average += (Math.min(frameGap, 60) - average) * .027;
      if (++sampleCount > 100 && average > 23 && level < tiers.length - 1) {
        level++;
        const previousWidth = width;
        width = 0;
        resize(previousWidth, height);
        sampleCount = 0;
      }
      interval += frameGap;
    }
    if (interval && interval < tiers[level].interval) return;
    interval = 0;

    const narrow = width < 768;
    const plateRatio = 16 / 9;
    const frameHeight = narrow ? height*(closing ? .59 : .67) : height;
    const coverWidth = Math.max(width, frameHeight*plateRatio);
    const coverHeight = coverWidth / plateRatio;
    const approach = through(p, .12, .83);
    const zoom = closing ? blend(1.56, 1.25, through(p, .05, .93)) : 1 + 2.32*approach + 2.25*through(p,.76,1);
    const iw = coverWidth*zoom, ih = coverHeight*zoom;
    // The framing converges on the same doorway in every crop. The return
    // takes a lower, wider position with the stone placed in the foreground.
    const anchorX = closing ? .755 : blend(narrow ? .795 : .61, .790, approach);
    const anchorY = closing ? .625 : blend(blend(.55,.648,approach),.542,through(p,.76,1));
    const screenX = closing ? (narrow ? .71 : .72) : blend(narrow ? .69 : .61, narrow ? .53 : .57, approach);
    const screenY = closing ? .60 : .55;
    const left = Math.max(width - iw, Math.min(0, width*screenX - iw*anchorX + shot.px*5));
    const top = Math.max(frameHeight - ih, Math.min(0, frameHeight*screenY - ih*anchorY + shot.py*3));
    plate.style.transform = `translate3d(${left}px,${top}px,0) scale(${iw/1920})`;
    shared.uImage.value.set(left, top, iw, ih);

    const lift = closing ? 0 : (1-through(p,.62,.84));
    const quiet = closing ? through(p,.57,1) : 0;
    const storm = closing ? 0 : distantStorm(time) * (1-through(p,.46,.77));
    shared.uTime.value = time;
    shared.uPointer.value.set(shot.px, shot.py);
    windShift = (windShift + wind * Math.min(Math.max(time-windTime,0),.065) * .023) % 100;
    windTime = time;
    shared.uWindShift.value = windShift;
    shared.uWind.value = wind;
    shared.uStorm.value = storm;
    shared.uCalm.value = quiet;
    shared.uImpact.value = closing ? through(p,.824,.855)*(1-through(p,.866,.966)) : 0;
    rim.color.copy(dim).lerp(bright, .57 + .21*wind);
    rim.intensity = 3.75 + 1.55*storm + wind*.72;
    fill.intensity = 1.55 + .62*storm;

    for (const clip of clips.values()) clip.weight = 0;
    if (closing) {
      const walk = ramp(p,.10,.50);
      const kneel = ramp(p,.50,.94);
      const stride = through(p,.10,.16) * (1-through(p,.42,.52));
      const pose = through(p,.46,.61);
      action("Idle",time*.29,(1-stride)*(1-pose));
      action("Return",walk*2.35,stride*(1-pose));
      action("Kneel",kneel,pose,true);
      const x = left+iw*blend(.787,.713, smooth(walk));
      const y = top+ih*blend(.706,.791,smooth(walk));
      const scale = ih*blend(.052,.113,smooth(walk));
      actor.position.set(x,-y,75);
      actor.rotation.set(-.12,blend(2.84,4.82,through(walk,.59,1)),0);
      actor.scale.setScalar(scale);
      actor.visible = p>.07;
      stone.visible = true;
      // Match the stone's upper face to the blade tip from the exported end pose.
      const endScale = ih*.113;
      stone.position.set(left+iw*.713+planted.x*endScale,
        -(top+ih*.791)+planted.y*endScale-ih*.048, 75+planted.z*endScale);
      shared.uStone.value.set(stone.position.x,-stone.position.y-ih*.044);
      stone.rotation.set(-.17,.52,0);
      stone.scale.setScalar(ih*.12);
    } else {
      const drift = Math.min(time/3.7,1)*(1-through(p,.01,.20));
      const walk = through(p,.04,.76);
      const stride = Math.max((1-through(time,2.8,4))*drift, through(p,.06,.16)*(1-through(p,.69,.79)));
      const hurry = stride * wind;
      action("Idle",time*.34,(1-stride)*(1-wind));
      action("BraceIdle",time*.68,(1-stride)*wind);
      action("Walk",drift*1.37+walk*5.02,stride-hurry);
      action("Brace",drift*1.12+walk*4.23,hurry);
      const x = left+iw*(.658 + .034*drift + .132*walk);
      const y = top+ih*(.805-.037*drift-.102*walk);
      const scale = ih*(.098-.019*drift-.051*walk)*(.76+.24*lift);
      actor.position.set(x,-y,75);
      actor.rotation.set(-.12,blend(-.87,-.20,walk) + wind*.09,0);
      actor.scale.setScalar(scale);
      actor.visible = p < .82;
      stone.visible = false;
    }
    shadow.visible = actor.visible;
    shadow.position.set(actor.position.x+actor.scale.x*.12, actor.position.y+actor.scale.x*.017, 4);
    shadow.scale.set(actor.scale.x*.46,actor.scale.x*.073,1);
    mixer.update(0);
    dustGeo.setDrawRange(0,Math.round(tiers[level].dust*(1-.56*quiet)));

    renderer.setScissorTest(false);
    renderer.clear(true, true, true);
    // The sky and foreground haze are painted behind the moving silhouette.
    const startX = Math.max(0, left+iw*.43);
    const startY = Math.max(0, height-top-ih*.89);
    renderer.setScissor(startX, startY, Math.max(0,width-startX), Math.max(0,height-startY));
    renderer.setScissorTest(true);
    renderer.render(shade, view);
    renderer.setScissorTest(false);
    renderer.clearDepth();
    renderer.render(scene, camera);
  }

  return {
    attach, paint,
    dispose() {
      attach(null);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      mixer.stopAllAction();
      mixer.uncacheRoot(actor);
      disposeAssets();
      [mistGeo, dustGeo, shadowGeo, mist, dust, shadowMaterial].forEach((item) => item.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

function distantStorm(time: number) {
  // One dissipating cloud-light pulse per irregular cycle. It stays far below
  // a white frame and never repeats rapidly.
  const cycle = Math.floor(time/13);
  const elapsed = time - cycle*13 - (5.4 + (Math.sin(cycle*4.1)+1)*1.9);
  return elapsed < 0 ? 0 : through(elapsed,0,.19)*(1-through(elapsed,.21,1.14));
}
