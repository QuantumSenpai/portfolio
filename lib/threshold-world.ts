import {
  AdditiveBlending, AmbientLight, BackSide, BoxGeometry, BufferAttribute, BufferGeometry,
  CanvasTexture, Color, DirectionalLight, DoubleSide, FogExp2, IcosahedronGeometry,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, RepeatWrapping,
  Scene, ShaderMaterial, SphereGeometry, Vector2, type Texture, type Material,
} from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { Reflector } from "three/addons/objects/Reflector.js";

export const doorway = { x: 2.1, z: -7, halfWidth: 1.09, height: 3.85 };
const water = [
  [-.21,5.7,2.75,3.75],[2.45,2.95,1.40,2.75],[1.23,-.24,1.30,2.09],
  [2.08,-3.51,1.06,2.23],[-2.87,-1.29,1.37,1.65],[3.97,-4.6,1.64,1.81],
] as const;
const puddleDistance = (x: number,z: number) => Math.min(...water.map(([a,b,w,h]) => Math.hypot((x-a)/w,(z-b)/h)));
const noise = (x:number,z:number) => Math.sin(x*.72+z*.46)*.43 + Math.sin(x*2.3-z*.94)*.23 + Math.cos(z*3.41+x*1.71)*.17 + Math.sin(x*9.2+z*7.9)*.085;
const clamp = (t:number) => Math.max(0,Math.min(1,t));
export function groundAt(x: number,z: number) {
  const path = clamp(Math.abs(x - (1.12 + clamp(-z/7)*.98))*.62);
  const shelves = Math.max(0,Math.sin(x*.29-z*.1)+Math.cos(z*.32))*.31*path;
  const terrain = noise(x,z)*(.055+path*.47) + shelves;
  const edge = clamp((puddleDistance(x,z)-.83)/.37);
  return -.087 + (terrain+.087)*edge;
}

const vertex = `
varying vec3 vWorld;
varying vec2 vUv;
void main(){ vWorld=(modelMatrix*vec4(position,1.)).xyz; vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
`;
const grain = `
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
`;

function surfaceTexture(kind: "rock" | "cloth") {
  const canvas = document.createElement("canvas");
  canvas.width=canvas.height=128;
  const context=canvas.getContext("2d")!;
  const pixels=context.createImageData(128,128);
  let seed=43971;
  for(let y=0;y<128;y++) for(let x=0;x<128;x++) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const jitter=seed/4294967296;
    const wave=kind==="cloth" ? Math.sin(x*Math.PI/2)*Math.cos(y*Math.PI/2)*.09+jitter*.025
      : Math.sin(x*.24+y*.37)*.17 + Math.cos(x*.61-y*.32)*.10 + Math.sin((x+y)*1.03)*.053+jitter*.12;
    const i=(y*128+x)*4;
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=128+wave*254;
    pixels.data[i+3]=255;
  }
  context.putImageData(pixels,0,0);
  const texture=new CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=RepeatWrapping;
  texture.repeat.set(kind==="cloth"?4:8,kind==="cloth"?4:8);
  return texture;
}

export function createThresholdWorld(maps: {color?:Texture;normal?:Texture;rough?:Texture}) {
  const scene=new Scene();
  scene.fog=new FogExp2(0x131f2b,.031);
  const rockTexture=surfaceTexture("rock"), clothTexture=surfaceTexture("cloth");
  const skyMaterial=new ShaderMaterial({
    side:BackSide, depthWrite:false,
    uniforms:{storm:{value:0},clock:{value:0}},
    vertexShader:vertex,
    fragmentShader:`varying vec3 vWorld; uniform float storm; uniform float clock; ${grain}
      void main(){vec3 d=normalize(vWorld-cameraPosition);float horizon=pow(1.-clamp(d.y*1.9,0.,1.),4.);
        vec2 p=d.xz/(max(.11,d.y+.25))*.98+vec2(clock*.007,0.);
        float cloud=n(p*3.)*.66+n(p*7.)*.24+n(p*13.)*.10;
        vec3 c=mix(vec3(.006,.012,.021),vec3(.058,.089,.125),horizon);
        c*=.71+.55*cloud;
        c+= vec3(.10,.15,.22)*smoothstep(.38,.72,cloud)*(horizon*.28+storm*.24);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const sky=new Mesh(new SphereGeometry(84,28,16),skyMaterial);
  sky.renderOrder=-12;
  scene.add(sky);

  const ground=new PlaneGeometry(91,99,137,148);
  ground.rotateX(-Math.PI/2);
  ground.translate(0,0,-31);
  const positions=ground.getAttribute("position");
  const colors=new Float32Array(positions.count*3);
  for(let i=0;i<positions.count;i++) {
    const x=positions.getX(i), z=positions.getZ(i), y=groundAt(x,z);
    positions.setY(i,y);
    const dark=.42+.40*clamp((y+.12)*2.3)+.10*noise(x*4,z*2);
    colors.set([dark*.89,dark*.97,dark],i*3);
  }
  ground.setAttribute("color",new BufferAttribute(colors,3));
  ground.computeVertexNormals();
  ground.getAttribute("uv").array.forEach((v,i,array)=>array[i]=v*31);
  const basalt=new MeshStandardMaterial({
    color:maps.color?0x788086:0x26333c,vertexColors:true,roughness:.76,metalness:.06,
    map:maps.color,normalMap:maps.normal,roughnessMap:maps.rough,normalScale:new Vector2(.78,.78),
    ...(maps.normal?{}:{bumpMap:rockTexture,bumpScale:.045}),
  });
  const groundMesh=new Mesh(ground,basalt);
  groundMesh.receiveShadow=true;
  scene.add(groundMesh);
  const rockMat=new MeshStandardMaterial({
    color:maps.color?0x505b64:0x182630,roughness:.75,metalness:.05,
    map:maps.color,normalMap:maps.normal,normalScale:new Vector2(.57,.57),
    ...(maps.normal?{}:{bumpMap:rockTexture,bumpScale:.045}),
  });
  const silhouettes=new MeshStandardMaterial({color:0x1b303e,roughness:.95});
  const rockPlacements=[
    [-4.7,3,3.5,1.5,1.6],[-3.55,-1.9,1.75,.69,1.01],[-2.8,-5.42,1.17,.42,.66],
    [5.55,3.44,2.7,1.05,1.98],[4.44,.62,1.6,.65,.94],[5.0,-4.9,2.1,.9,1.08],
    [6.3,-9,3.0,1.5,3.1],[-5.2,-10,2.1,1.3,2],[-1.35,3.67,.58,.15,.31],
    [3.50,4.61,.94,.26,.60],[.16,-3.8,.51,.15,.25],[-.38,-6.3,.63,.23,.47],
    [-13,-22,9,3.5,7],[14,-23,10,4.1,8],[-26,-38,14,8,11],[22,-41,19,6,12],
  ];
  rockPlacements.forEach(([x,z,w,h,d],index)=>{
    const primitive=new IcosahedronGeometry(1,index>11?4:10);
    primitive.deleteAttribute("normal");
    const geo=mergeVertices(primitive);
    primitive.dispose();
    const vertices=geo.getAttribute("position");
    for(let i=0;i<vertices.count;i++){
      const a=vertices.getX(i), b=vertices.getY(i), c=vertices.getZ(i);
      const r=1+noise(a*3.5+index,c*3.5+b)*.20+noise(a*14.+b*5,c*14.)*.06;
      const shelf=Math.max(-.26,b*r)*(.82+.13*Math.cos(c*3.4+index));
      vertices.setXYZ(i,a*r,shelf + noise(a*6+index,c*6+b)*.055,c*r);
    }
    geo.computeVertexNormals();
    const rock=new Mesh(geo,index>11?silhouettes:rockMat);
    rock.position.set(x,groundAt(x,z)-.05,z);
    rock.scale.set(w,h,d);
    rock.rotation.y=index*.73;
    rock.receiveShadow=index<12;
    rock.castShadow=index<6;
    scene.add(rock);
  });

  const frameMat=new MeshStandardMaterial({color:0x283641,metalness:.64,roughness:.39,bumpMap:rockTexture,bumpScale:.015});
  const edgeMat=new MeshBasicMaterial({color:new Color().setRGB(2.4,3.4,4.6)});
  const {x,z,halfWidth:r,height:h}=doorway;
  function framePart(width:number,height:number,depth:number,x:number,y:number,z:number,material:Material=frameMat){
    const piece=new Mesh(new BoxGeometry(width,height,depth),material);
    piece.position.set(x,y,z);
    scene.add(piece);
  }
  for(const side of [-1,1]){
    framePart(.29,h+.1,.58,x+side*(r+.139),h/2,z);
    framePart(.052,h,.035,x+side*r,h/2,z+.30,edgeMat);
    framePart(.041,h,.038,x+side*r,h/2,z-.29,edgeMat);
    framePart(.77,.12,.93,x+side*(r+.12),.04,z);
  }
  framePart(2*r+.54,.28,.58,x,h+.10,z);
  framePart(2*r+.044,.047,.036,x,h,z+.3,edgeMat);
  framePart(2*r+.044,.047,.037,x,h,z-.29,edgeMat);
  const haze=new ShaderMaterial({
    uniforms:{clock:{value:0},exposure:{value:0},gust:{value:0}},vertexShader:vertex,transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending,
    fragmentShader:`varying vec2 vUv; uniform float clock;uniform float exposure;uniform float gust;${grain}
    void main(){vec2 q=abs(vUv-.5);float y=exp(-pow((vUv.y-.13)*4.,2.));
      float border=min(abs(q.x-.339),abs(vUv.y-.85)*1.6+.31*step(.35,q.x));
      float glow=exp(-border*24.)*(1.-smoothstep(.34,.50,q.y))*0.23;
      float air=exp(-dot((vUv-vec2(.5,.24))*vec2(3.5,2.8),(vUv-vec2(.5,.24))*vec2(3.5,2.8)));
      float d=n(vUv*vec2(15.,6.)+vec2(-clock*.1,clock*.02));
      gl_FragColor=vec4(.37,.64,.86,air*(.05+.07*d+.39*exposure)+glow*(.45+.2*gust)+y*d*.032);
    }`,
  });
  const air=new Mesh(new PlaneGeometry(3.3,5.08),haze);
  air.position.set(x,1.91,z+.02);
  scene.add(air);

  const wetVertices:number[]=[], shoreWeights:number[]=[];
  for(const [a,b,w,d] of water){
    for(let i=0;i<38;i++){
      const p=i*Math.PI/19,q=(i+1)*Math.PI/19;
      const u=(t:number)=>.98+.087*Math.sin(t*5+a)+.063*Math.cos(t*9+b);
      wetVertices.push(a,-b,0,a+Math.cos(p)*w*u(p),-b+Math.sin(p)*d*u(p),0,a+Math.cos(q)*w*u(q),-b+Math.sin(q)*d*u(q),0);
      shoreWeights.push(1,0,0);
    }
  }
  const wetGeometry=new BufferGeometry();
  wetGeometry.setAttribute("position",new BufferAttribute(new Float32Array(wetVertices),3));
  wetGeometry.setAttribute("shoreWeight",new BufferAttribute(new Float32Array(shoreWeights),1));
  const reflection=new Reflector(wetGeometry,{textureWidth:384,textureHeight:232,multisample:0,clipBias:.0015,
    shader:{
      uniforms:{color:{value:new Color()},tDiffuse:{value:null},textureMatrix:{value:null},clock:{value:0},gust:{value:0}},
      vertexShader:`uniform mat4 textureMatrix;varying vec4 reflected;varying vec2 groundUV;attribute float shoreWeight;varying float shore;
      void main(){shore=shoreWeight;reflected=textureMatrix*vec4(position,1.);groundUV=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform sampler2D tDiffuse;uniform float clock;uniform float gust;varying vec4 reflected;varying vec2 groundUV;varying float shore;${grain}
      void main(){vec2 st=reflected.xy/reflected.w;
        vec2 p=groundUV*vec2(6.,16.)+vec2(clock*.63,-clock*.19);
        float chop=n(p)+n(p*2.1)*.58;
        vec2 ripple=vec2(chop-.75, n(p.yx*.8)-.5)*(.008+gust*.006);
        vec3 sampleColor=texture2D(tDiffuse,st+ripple).rgb*.57;
        sampleColor+=texture2D(tDiffuse,st+ripple+vec2(.003,-.007)).rgb*.14;
        gl_FragColor=vec4(sampleColor+vec3(.006,.010,.014),(.54+chop*.12)*smoothstep(.015,.22,shore));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }});
  reflection.rotation.x=-Math.PI/2;
  reflection.position.y=-.037;
  const waterMaterial=reflection.material as ShaderMaterial;
  waterMaterial.transparent=true;
  waterMaterial.depthWrite=false;
  reflection.renderOrder=2;
  scene.add(reflection);
  const ambient=new AmbientLight(0x9baac1,.84);
  const moon=new DirectionalLight(0x9cb8d5,1.37);
  moon.position.set(-3,9,-10);
  moon.target.position.set(1,0,-3.3);
  moon.castShadow=true;
  moon.shadow.mapSize.set(1024,1024);
  moon.shadow.camera.left=-9; moon.shadow.camera.right=9;
  moon.shadow.camera.top=10; moon.shadow.camera.bottom=-10;
  moon.shadow.camera.near=.2; moon.shadow.camera.far=36;
  moon.shadow.bias=-.00037;
  moon.shadow.normalBias=.04;
  scene.add(moon.target);
  const thresholdLight=new PointLight(0xaad9ff,113,30,2);
  thresholdLight.position.set(x,2.25,z+.5);
  const returnLight=new PointLight(0x97bbdb,22,9,2);
  returnLight.position.set(3.8,2.5,-2);
  scene.add(ambient,moon,thresholdLight,returnLight);

  const mist=new ShaderMaterial({
    transparent:true,depthWrite:false,side:DoubleSide,
    uniforms:{clock:{value:0},gust:{value:0},storm:{value:0}},
    vertexShader:vertex,
    fragmentShader:`varying vec2 vUv;varying vec3 vWorld;uniform float clock;uniform float gust;uniform float storm;${grain}
      void main(){vec2 q=vWorld.xz*.44+vec2(clock*(.12+.22*gust),0.);float vapour=n(q*2.)*.75+n(q*5.)*.25;
        vec2 a=(vUv-.5)*vec2(2.,2.);
        float edge=1.-smoothstep(.23,.98,length(a));
        float cold=exp(-length((vWorld.xz-vec2(2.1,-7.))*vec2(.20,.13)));
        gl_FragColor=vec4(.22+storm*.12,.35+storm*.15,.48+storm*.18,edge*max(.0,vapour-.27)*(.11+.44*cold));}
    `,
  });
  for(const [altitude,depth,size] of [[.15,-4.8,30],[.48,-10.5,29],[.91,-17.8,39]]){
    const sheet=new Mesh(new PlaneGeometry(size,size*.37),mist);
    sheet.rotation.x=-Math.PI/2;
    sheet.position.set(0,altitude,depth);
    sheet.renderOrder=3;
    scene.add(sheet);
  }

  return { scene, rockTexture, clothTexture, reflection, moon,
    light(time:number, wind:number, storm:number, exposure:number, closing:boolean, ripple:number){
      skyMaterial.uniforms.storm.value=storm;
      skyMaterial.uniforms.clock.value=time;
      mist.uniforms.clock.value=time;
      mist.uniforms.gust.value=wind;
      mist.uniforms.storm.value=storm;
      haze.uniforms.clock.value=time;
      haze.uniforms.gust.value=wind;
      haze.uniforms.exposure.value=exposure;
      waterMaterial.uniforms.clock.value=time;
      waterMaterial.uniforms.gust.value=wind+ripple*.24;
      thresholdLight.intensity=(closing?85:113)+wind*21+exposure*66;
      moon.intensity=1.37+storm*.87;
      ambient.intensity=.84+storm*.20;
      returnLight.intensity=closing?28:10;
    },
  };
}
