import {
  ACESFilmicToneMapping, AnimationMixer, BufferAttribute, BufferGeometry, CatmullRomCurve3,
  Euler, Mesh, MeshStandardMaterial, PerspectiveCamera, Plane, PlaneGeometry,
  PCFSoftShadowMap, Points, Raycaster, RepeatWrapping, ShaderMaterial, SkinnedMesh, SRGBColorSpace, Texture, TextureLoader, Vector2, Vector3, WebGLRenderer,
  type AnimationAction, type Material, type Object3D,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { blend, ramp, through, unit } from "./cinematic-timeline";
import { createThresholdWorld, doorway, groundAt } from "./threshold-world";

const tiers = [
  { name:"high", pixels:760_000, scale:1.12, interval:15.5, particles:98, reflection:1 },
  { name:"balanced", pixels:452_000, scale:.87, interval:22, particles:64, reflection:.65 },
  { name:"low", pixels:244_000, scale:.65, interval:30, particles:37, reflection:0 },
] as const;

export type Shot = {
  stage:"arrival"|"return"; progress:number; time:number; wind:number;
  px:number; py:number; frameGap:number;
};

const path = (points:number[][]) => new CatmullRomCurve3(points.map(([x,y,z])=>new Vector3(x,y,z)),false,"centripetal");
const arrivalCamera=path([[-.64,1.72,11.25],[-.76,1.67,7.56],[-.20,1.60,3.93],[.72,1.51,.36],[1.39,1.53,-3.81],[2.06,1.52,-6.96],[2.13,1.54,-8.66]]);
const arrivalLook=path([[-1.13,1.6,-6.2],[-.30,1.58,-6.7],[.52,1.62,-8.6],[1.62,1.75,-10.4],[2.07,1.73,-11.7],[2.10,1.70,-13],[2.12,1.69,-14.3]]);
const returnCamera=path([[-3.6,1.83,6.34],[-3.08,1.71,5.04],[-2.1,1.49,3.22],[-1.71,1.33,2.64]]);
const returnLook=path([[.71,1.46,-6.9],[.08,1.24,-4.45],[-.24,.91,-2.78],[-.39,.77,-2.68]]);

export async function createCinematicEngine(onLoss: () => void, signal: AbortSignal) {
  const loader=new TextureLoader();
  const loadMap=(name:string)=>loader.loadAsync(`/cinematic/terrain-${name}.webp`).then(texture=>{
    texture.wrapS=texture.wrapT=RepeatWrapping;
    if(name==="albedo")texture.colorSpace=SRGBColorSpace;
    texture.anisotropy=4;
    return texture;
  }).catch(()=>undefined);
  const [gltf,color,normal,rough]=await Promise.all([
    new GLTFLoader().loadAsync("/cinematic/threshold.glb"),loadMap("albedo"),loadMap("normal"),loadMap("roughness"),
  ]);
  const actor=gltf.scene;
  const found=actor.getObjectByName("Finale_basalt");
  if(!found) throw new Error("Finale basalt missing from the character export.");
  const stone:Object3D=found;
  stone.removeFromParent();
  const {scene,clothTexture,rockTexture,reflection,moon,light}=createThresholdWorld({color,normal,rough});
  scene.add(actor,stone);
  actor.traverse((node)=>{
    if(!(node instanceof Mesh)||!(node.material instanceof MeshStandardMaterial))return;
    node.castShadow=true;
    if(/ivory|binding|sole/i.test(node.material.name)){
      node.material.bumpMap=clothTexture;
      node.material.bumpScale=.007;
    }
    if(/steel/i.test(node.material.name)){
      node.material.metalness=.71;
      node.material.roughness=.29;
    }
  });
  stone.traverse(node=>{
    if(node instanceof Mesh&&node.material instanceof MeshStandardMaterial){
      node.castShadow=node.receiveShadow=true;
      if(color)node.material.map=color;
      if(normal){
        node.material.normalMap=normal;
        node.material.normalScale.set(.53,.53);
      }else{
        node.material.bumpMap=rockTexture;
        node.material.bumpScale=.026;
      }
    }
  });
  function disposeScene(){
    const materials=new Set<Material>();
    const textureSet=new Set<Texture>([clothTexture,rockTexture]);
    const geometry=new Set<BufferGeometry>();
    scene.traverse((node)=>{
      if(!(node instanceof Mesh || node instanceof Points))return;
      geometry.add(node.geometry);
      for(const mat of (Array.isArray(node.material)?node.material:[node.material])){
        materials.add(mat);
        for(const value of Object.values(mat))if(value instanceof Texture)textureSet.add(value);
      }
    });
    reflection.dispose();
    geometry.forEach(item=>item.dispose());
    materials.forEach(item=>item.dispose());
    textureSet.forEach(item=>item.dispose());
  }
  if(signal.aborted){disposeScene();return null;}
  let renderer:WebGLRenderer;
  try{
    renderer=new WebGLRenderer({antialias:false,alpha:false,powerPreference:"low-power"});
  } catch {
    disposeScene();
    return null;
  }
  renderer.toneMapping=ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.1;
  renderer.info.autoReset=false;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const canvas=renderer.domElement;
  canvas.className="portal-canvas cinematic-canvas";
  canvas.setAttribute("aria-hidden","true");

  const contextLoss=(event:Event)=>{event.preventDefault();onLoss();};
  canvas.addEventListener("webglcontextlost",contextLoss);
  const camera=new PerspectiveCamera(39,1,.045,148);
  const target=new Vector3(), lightPoint=new Vector3();
  const pointer=new Vector2(), hit=new Vector3(), ray=new Raycaster();
  const portalPlane=new Plane(new Vector3(0,0,1),-doorway.z);
  const mixer=new AnimationMixer(actor);
  const clips=new Map<string,AnimationAction>();
  for(const clip of gltf.animations){
    const action=mixer.clipAction(clip).play();
    action.paused=true;
    action.weight=0;
    clips.set(clip.name,action);
  }
  function play(name:string,time:number,weight:number,normalized=false){
    const action=clips.get(name);
    if(!action||weight<=.0001)return;
    const seconds=action.getClip().duration;
    action.time=normalized?unit(time)*(seconds-.001):time%seconds;
    action.weight=weight;
  }

  const finaleX=.84, finaleZ=-2.04, finaleYaw=-1.43;
  const blade=actor.getObjectByName("Tapered_curved_blade");
  const planted=new Vector3(.65,.42,-.06);
  play("Place",1,1,true);
  mixer.update(0);
  actor.updateMatrixWorld(true);
  if(blade instanceof SkinnedMesh){
    const positions=blade.geometry.getAttribute("position");
    let tip=0;
    for(let i=1;i<positions.count;i++)if(positions.getY(i)<positions.getY(tip))tip=i;
    planted.fromBufferAttribute(positions,tip);
    blade.applyBoneTransform(tip,planted);
    blade.localToWorld(planted).applyEuler(new Euler(0,finaleYaw,0));
  }
  const stoneX=finaleX+planted.x, stoneZ=finaleZ+planted.z;
  const stoneY=groundAt(stoneX,stoneZ);
  stone.position.set(stoneX,stoneY-.035,stoneZ);
  const contactHeight=planted.y+Math.max(-.038,groundAt(finaleX,finaleZ))+.012-stoneY;
  stone.scale.y=Math.max(.47,Math.min(1.5,(contactHeight+.032)/.421));

  const shadowMaterial=new ShaderMaterial({
    transparent:true, depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
    vertexShader:"varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:"varying vec2 v;void main(){gl_FragColor=vec4(.001,.003,.004,.65*(1.-smoothstep(.04,1.,dot(v,v))));}",
  });
  const shadow=new Mesh(new PlaneGeometry(1,1),shadowMaterial);
  const stoneShadow=new Mesh(shadow.geometry,shadowMaterial);
  shadow.rotation.x=stoneShadow.rotation.x=-Math.PI/2;
  shadow.renderOrder=stoneShadow.renderOrder=1;
  stoneShadow.scale.set(1.48,1.02,1);
  stoneShadow.position.set(stoneX,stoneY+.018,stoneZ);
  scene.add(shadow,stoneShadow);
  const texturelessDust=new BufferGeometry();
  texturelessDust.setAttribute("position",new BufferAttribute(new Float32Array(tiers[0].particles*3),3));
  texturelessDust.setAttribute("seed",new BufferAttribute(Float32Array.from({length:tiers[0].particles},(_,index)=>index+1),1));
  const dustMat=new ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{clock:{value:0},wind:{value:0},ratio:{value:1},quiet:{value:0},strike:{value:0},contact:{value:new Vector3(stoneX,stoneY+.2,stoneZ)}},
    vertexShader:`attribute float seed;uniform float clock;uniform float wind;uniform float ratio;uniform float quiet;uniform float strike;uniform vec3 contact;varying float strength;
      float r(float v){return fract(sin(v*41.73)*38197.163);}
      void main(){
        float life=mix(2.1,5.8,r(seed*1.8));float t=clock/life+r(seed*7.);float age=fract(t);
        float born=seed+floor(t)*.31;
        vec3 point=vec3(2.1+mix(-1.03,1.03,r(born*1.3)),.12+pow(r(born*5.7),1.6)*3.60,-6.89);
        point+=vec3(-.40-wind*.57,.04, .62+wind*.73)*age*life;
        point.x+=sin(age*13.+seed)*age*(.15+wind*.12);point.y+=sin(age*9.+seed*.71)*age*.17;
        strength=smoothstep(.0,.19,age)*(1.-smoothstep(.49,1.,age))*(.24+r(seed*3.)*.46)*(1.-quiet*.8);
        if(strike>.001&&seed<15.){float a=seed*2.399;point=contact+vec3(cos(a),.25+r(seed)*.42,sin(a))*(1.-strike)*.37;strength=strike*.42;}
        vec4 view=modelViewMatrix*vec4(point,1.);
        gl_Position=projectionMatrix*view;gl_PointSize=clamp((7.+r(seed*2.)*6.)*ratio/-view.z,1.,3.1);
      }`,
    fragmentShader:"varying float strength;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.64,.83,1.,strength*(1.-smoothstep(.12,1.,d)));}",
  });
  const dust=new Points(texturelessDust,dustMat);
  dust.frustumCulled=false;
  dust.renderOrder=5;
  scene.add(dust);
  const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
  let level=fine?(navigator.hardwareConcurrency>=8?0:1):2;
  let width=0,height=0,stageHeight=0,ratio=1,elapsed=0,avg=16.7,samples=0,draw=0;
  let stage:HTMLElement|null=null;
  const reflectionRender=reflection.onBeforeRender.bind(reflection);
  reflection.onBeforeRender=(...args)=>{
    const divisor=level===0?2:3;
    if(draw%divisor===0 || reflection.forceUpdate){
      reflection.forceUpdate=false;
      reflectionRender(...args);
    }
  };

  function resize(w:number,h:number){
    if(w===width&&h===stageHeight)return;
    width=Math.max(1,w);
    stageHeight=Math.max(1,h);
    height=width<768?Math.round(stageHeight*.65):stageHeight;
    const tier=tiers[level];
    ratio=Math.min(devicePixelRatio||1,tier.scale,Math.sqrt(tier.pixels/(width*height)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    dustMat.uniforms.ratio.value=ratio;
    reflection.visible=tier.reflection>0;
    moon.castShadow=level<2;
    renderer.shadowMap.needsUpdate=moon.castShadow;
    if(reflection.visible){
      reflection.getRenderTarget().setSize(Math.round(384*tier.reflection),Math.round(232*tier.reflection));
      reflection.forceUpdate=true;
    }
    canvas.dataset.quality=tier.name;
  }

  function attach(next:HTMLElement|null,w=0,h=0){
    if(next!==stage){
      stage?.removeAttribute("data-live");
      canvas.remove();
      stage=next;
      stage?.querySelector(".cinematic-layer")?.append(canvas);
      if(stage){
        stage.dataset.live="true";
        reflection.forceUpdate=true;
      }
    }
    if(stage)resize(w,h);
    canvas.dataset.running=String(Boolean(stage));
  }

  function portalHit(x:number,y:number){
    if(!stage||stage.dataset.shot!=="arrival"||camera.position.z<doorway.z)return false;
    const rect=canvas.getBoundingClientRect();
    if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)return false;
    pointer.set(2*(x-rect.left)/rect.width-1,1-2*(y-rect.top)/rect.height);
    ray.setFromCamera(pointer,camera);
    return !!ray.ray.intersectPlane(portalPlane,hit)&&Math.abs(hit.x-doorway.x)<doorway.halfWidth&&hit.y>0&&hit.y<doorway.height;
  }

  function paint({stage:shot,progress:p,time,wind,px,py,frameGap}:Shot){
    if(!stage)return;
    elapsed+=frameGap;
    avg+=(Math.min(frameGap,60)-avg)*.027;
    if(++samples>95&&avg>24&&level<2){
      level++;samples=0;
      const w=width;
      width=0;
      resize(w,stageHeight);
    }
    if(elapsed<tiers[level].interval-.6)return;
    elapsed=0;
    draw++;
    const closing=shot==="return", narrow=width<768;
    const dolly=closing?through(p,.02,.96):p;
    const shotCamera=closing?returnCamera:arrivalCamera;
    const shotLook=closing?returnLook:arrivalLook;
    shotCamera.getPoint(dolly,camera.position);
    shotLook.getPoint(dolly,target);
    if(narrow){
      const weight=closing?1:1-through(p,.48,.91);
      camera.position.x+=.57*weight;
      target.x+=(closing?1.5:2.38)*weight;
      target.y-=.20*weight;
    }
    camera.position.x+=px*(closing?.035:.092);
    camera.position.y+=py*.045;
    camera.fov=narrow?54:39;
    camera.updateProjectionMatrix();
    camera.lookAt(target);
    camera.updateMatrixWorld();

    for(const clip of clips.values())clip.weight=0;
    if(closing){
      const travel=through(p,.08,.53), stride=through(p,.09,.19)*(1-through(p,.46,.56));
      const finishing=through(p,.50,.64), settle=through(p,.94,1);
      const insideKneel=ramp(p,.53,.79)*.79;
      play("Return",travel*7.1,stride*(1-finishing));
      play("Stop",ramp(p,.44,.56),through(p,.43,.47)*(1-through(p,.53,.57))*(1-finishing)*.45,true);
      play("Idle",time*.3,(1-stride)*(1-finishing));
      const placing=through(p,.775,.825);
      play("Kneel",insideKneel,finishing*(1-placing),true);
      play("Place",ramp(p,.80,.947),finishing*placing*(1-settle),true);
      play("Rest",time*.24,finishing*placing*settle);
      actor.position.set(blend(doorway.x,finaleX,travel),0,blend(-7.58,finaleZ,travel));
      actor.rotation.y=blend(2.85,4.853,through(p,.38,.56));
      actor.visible=p>.035;
    }else{
      const walk=through(p,.025,.865);
      const drift=Math.min(time/4.6,1)*(1-through(p,.015,.19));
      const stride=Math.max(through(p,.02,.13)*(1-through(p,.84,.91)),through(time,0,.7)*(1-through(time,3.7,4.65))*drift);
      const locomotion=drift*1.19+walk*13.08;
      const crossing=through(p,.65,.81);
      const approach=through(p,.22,.36)*(1-crossing);
      play("Idle",time*.32,(1-stride)*(1-wind));
      play("BraceIdle",time*.58,(1-stride)*wind);
      play("Brace",locomotion,stride*wind);
      play("Walk",locomotion,stride*(1-wind)*(1-approach-crossing));
      play("Approach",locomotion,stride*(1-wind)*approach);
      play("Cross",locomotion,stride*(1-wind)*crossing);
      actor.position.set(blend(.47,doorway.x,through(p,.09,.78))+.17*drift,0,blend(3.47,-7.78,walk)-.84*drift);
      actor.rotation.y=blend(-.21,-.025,walk)+wind*.075;
      actor.visible=p<.98;
    }
    actor.position.y=Math.max(-.038,groundAt(actor.position.x,actor.position.z))+.012;
    actor.scale.setScalar(1);
    stone.visible=closing;
    stoneShadow.visible=closing;
    shadow.visible=actor.visible;
    shadow.position.copy(actor.position);
    shadow.position.y=groundAt(actor.position.x,actor.position.z)+.024;
    shadow.scale.set(closing?1.02:.88,closing?.69:.54,1);
    mixer.update(0);

    const ion=closing?0:through(p,.73,.955);
    const storm=closing?0:distantStorm(time)*(1-through(p,.63,.87));
    const strike=closing?through(p,.83,.866)*(1-through(p,.87,.955)):0;
    light(time,wind,storm,ion,closing,strike);
    renderer.toneMappingExposure=1.13+ion*.36;
    dustMat.uniforms.clock.value=time;
    dustMat.uniforms.wind.value=wind;
    dustMat.uniforms.quiet.value=closing?through(p,.51,.91):0;
    dustMat.uniforms.strike.value=strike;
    texturelessDust.setDrawRange(0,tiers[level].particles);
    lightPoint.set(doorway.x,doorway.height*.53,doorway.z).project(camera);
    stage.style.setProperty("--threshold-x",`${blend(unit((lightPoint.x+1)/2),.53,through(p,.90,.98))*100}%`);
    stage.style.setProperty("--threshold-y",`${blend(unit((1-lightPoint.y)/2),.50,through(p,.90,.98))*height/stageHeight*100}%`);
    if(moon.castShadow&&draw%3===1)renderer.shadowMap.needsUpdate=true;
    renderer.info.reset();
    renderer.render(scene,camera);
    if(draw%30===1){
      canvas.dataset.drawCalls=String(renderer.info.render.calls);
      canvas.dataset.triangles=String(renderer.info.render.triangles);
    }
  }

  return {attach,paint,portalHit,dispose(){
    attach(null);
    canvas.removeEventListener("webglcontextlost",contextLoss);
    mixer.stopAllAction();
    mixer.uncacheRoot(actor);
    disposeScene();
    moon.shadow.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }};
}

function distantStorm(time:number){
  const cycle=Math.floor(time/16.3);
  const age=time-cycle*16.3-(7.3+(Math.sin(cycle*4.1)+1)*2.02);
  return through(age,0,.19)*(1-through(age,.23,1.22))*.69;
}
