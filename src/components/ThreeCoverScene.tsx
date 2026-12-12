import { useEffect, useRef } from 'react';
import * as THREE from 'three';
type Props = { theme: string };
const palettes: Record<string, { gold: number; rose: number; light: number }> = {
 royal:{gold:0xe3bd7c,rose:0x963d51,light:0xffe6c2},blush:{gold:0xd8a987,rose:0xc77f8b,light:0xffe4df},
 minimal:{gold:0xb7ae91,rose:0x8b8977,light:0xf1e7d4},marigold:{gold:0xf0bd4f,rose:0xc46a27,light:0xffe5a2},
 palace:{gold:0xe7bf83,rose:0x9d6040,light:0xffe6c4},sacred:{gold:0xe8b66c,rose:0xa34438,light:0xffe2aa},
 garden:{gold:0xc9b982,rose:0x75865d,light:0xe8edc8},elephant:{gold:0xe4b17c,rose:0xa84f5b,light:0xffdfd2}
};
export default function ThreeCoverScene({theme}:Props){
 const host=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=host.current;if(!el)return;
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}catch{return;}
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35));renderer.setClearColor(0,0);el.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.1,100);camera.position.z=9;
  const group=new THREE.Group();scene.add(group);const colors=palettes[theme]||palettes.royal;
  const gold=new THREE.MeshPhysicalMaterial({color:colors.gold,metalness:.78,roughness:.22,clearcoat:.7,transparent:true,opacity:.92});
  const rose=new THREE.MeshPhysicalMaterial({color:colors.rose,metalness:.48,roughness:.28,clearcoat:.8,transparent:true,opacity:.88});
  const pearl=new THREE.MeshPhysicalMaterial({color:colors.light,metalness:.22,roughness:.18,transparent:true,opacity:.7});
  const outer=new THREE.Mesh(new THREE.TorusGeometry(2.08,.022,10,120),gold);outer.rotation.set(.22,.28,0);group.add(outer);
  const inner=new THREE.Mesh(new THREE.TorusGeometry(1.72,.014,8,120),rose);inner.rotation.set(-.3,.18,.25);group.add(inner);
  const halo=new THREE.Mesh(new THREE.TorusGeometry(1.25,.012,8,100),pearl);halo.rotation.x=Math.PI/2.8;group.add(halo);
  const lotus=new THREE.Group();
  for(let n=0;n<10;n++){const a=n/10*Math.PI*2;const p=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),n%2?rose:gold);p.scale.set(.22,.52,.12);p.position.set(Math.cos(a)*.42,Math.sin(a)*.42,0);p.rotation.z=a-Math.PI/2;lotus.add(p);}
  const heart=new THREE.Mesh(new THREE.SphereGeometry(.19,24,18),pearl);heart.scale.set(1,.72,.8);lotus.add(heart);group.add(lotus);
  const floaters:THREE.Mesh[]=[];
  for(let n=0;n<9;n++){const m=new THREE.Mesh(new THREE.SphereGeometry(.09+(n%3)*.025,12,10),n%2?rose:gold);m.scale.set(.65,1.6,.25);m.position.set(Math.cos(n*2.4)*(2.3+(n%2)*.45),Math.sin(n*2.4)*1.7,-.3+(n%3)*.12);m.userData={phase:n*.9,baseY:m.position.y,baseX:m.position.x,speed:.45+(n%4)*.13};group.add(m);floaters.push(m);}
  const count=65,positions=new Float32Array(count*3),phases=new Float32Array(count);
  for(let n=0;n<count;n++){positions[n*3]=(Math.random()-.5)*7.4;positions[n*3+1]=(Math.random()-.5)*4.4;positions[n*3+2]=-1.2+Math.random()*.8;phases[n]=Math.random()*Math.PI*2;}
  const dustGeometry=new THREE.BufferGeometry();dustGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const dustMaterial=new THREE.PointsMaterial({color:colors.light,size:.035,transparent:true,opacity:.72,depthWrite:false});const dust=new THREE.Points(dustGeometry,dustMaterial);group.add(dust);
  scene.add(new THREE.AmbientLight(0xffffff,1.55));const key=new THREE.PointLight(colors.light,28,18);key.position.set(2.6,3.2,4);scene.add(key);const rim=new THREE.PointLight(colors.gold,16,14);rim.position.set(-3,-2,2);scene.add(rim);
  let px=0,py=0,frame=0,visible=true,time=0;
  const resize=()=>{const r=el.getBoundingClientRect();renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false);camera.aspect=Math.max(1,r.width)/Math.max(1,r.height);camera.position.z=r.width<480?10.2:9;camera.updateProjectionMatrix();};
  resize();const ro=new ResizeObserver(resize);ro.observe(el);const io=new IntersectionObserver(es=>{visible=es[0]?.isIntersecting??true;});io.observe(el);
  const move=(e:PointerEvent)=>{const r=el.getBoundingClientRect();px=((e.clientX-r.left)/r.width-.5)*.5;py=((e.clientY-r.top)/r.height-.35)*.35;};
  const leave=()=>{px=0;py=0;};el.addEventListener('pointermove',move,{passive:true});el.addEventListener('pointerleave',leave);
  const animate=()=>{frame=requestAnimationFrame(animate);if(!visible)return;time+=.012;if(!reduced){group.rotation.y+=(px-group.rotation.y)*.025;group.rotation.x+=(-py-group.rotation.x)*.025;outer.rotation.z+=.0018;inner.rotation.z-=.00125;halo.rotation.z+=.0024;lotus.rotation.z-=.0032;lotus.rotation.x=Math.sin(time*.55)*.08;
   floaters.forEach(m=>{const d=m.userData as {phase:number;baseY:number;baseX:number;speed:number};m.position.y=d.baseY+Math.sin(time*d.speed+d.phase)*.16;m.position.x=d.baseX+Math.cos(time*d.speed*.7+d.phase)*.09;m.rotation.z+=.003*d.speed;});
   const attr=dustGeometry.getAttribute('position') as THREE.BufferAttribute;for(let n=0;n<count;n++)attr.setY(n,positions[n*3+1]+Math.sin(time*.35+phases[n])*.035);attr.needsUpdate=true;
  }renderer.render(scene,camera);};animate();
  return()=>{cancelAnimationFrame(frame);ro.disconnect();io.disconnect();el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);outer.geometry.dispose();inner.geometry.dispose();halo.geometry.dispose();heart.geometry.dispose();floaters.forEach(m=>m.geometry.dispose());lotus.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});dustGeometry.dispose();[gold,rose,pearl,dustMaterial].forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove();};
 },[theme]);
 return <div className="three-cover-scene" ref={host} aria-hidden="true"/>;
}
