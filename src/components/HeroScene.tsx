import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function HeroScene() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }); } catch { return; }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0, 0);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
    camera.position.z = 9;
    const group = new THREE.Group(); scene.add(group);
    const gold = new THREE.MeshStandardMaterial({ color: 0xc7a36b, metalness: .72, roughness: .24 });
    const rose = new THREE.MeshStandardMaterial({ color: 0x9a5260, metalness: .38, roughness: .32 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9, .025, 12, 120), gold);
    ring.rotation.set(.8, .2, .25); group.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.48, .018, 10, 100), rose);
    ring2.rotation.set(1.2, .7, -.4); group.add(ring2);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.46, 1), new THREE.MeshPhysicalMaterial({ color: 0xf0d9bd, metalness: .2, roughness: .12, transmission: .15, transparent: true, opacity: .9 }));
    group.add(gem);
    const petals: THREE.Mesh[] = [];
    const geo = new THREE.IcosahedronGeometry(.055, 1);
    for (let i = 0; i < 34; i++) {
      const p = new THREE.Mesh(geo, i % 3 ? gold : rose);
      p.position.set((Math.random() - .5) * 7, (Math.random() - .5) * 7, (Math.random() - .5) * 3);
      p.userData.phase = Math.random() * Math.PI * 2;
      group.add(p); petals.push(p);
    }
    scene.add(new THREE.AmbientLight(0xffffff, 1.3));
    const light = new THREE.PointLight(0xffe2bd, 35, 18); light.position.set(3, 4, 5); scene.add(light);
    const resize = () => { const r = el.getBoundingClientRect(); renderer.setSize(Math.max(1,r.width),Math.max(1,r.height),false); camera.aspect=Math.max(1,r.width)/Math.max(1,r.height); camera.updateProjectionMatrix(); };
    resize(); const observer = new ResizeObserver(resize); observer.observe(el);
    let x=0,y=0,frame=0;
    const move=(e:PointerEvent)=>{const r=el.getBoundingClientRect();x=((e.clientX-r.left)/r.width-.5)*.6;y=((e.clientY-r.top)/r.height-.5)*.5;};
    el.addEventListener('pointermove',move,{passive:true});
    const animate=()=>{frame=requestAnimationFrame(animate);if(!reduced){group.rotation.y+=(x-group.rotation.y)*.018;group.rotation.x+=(-y-group.rotation.x)*.018;ring.rotation.z+=.002;ring2.rotation.y-=.0015;gem.rotation.y+=.006;petals.forEach(p=>{p.position.y+=Math.sin(performance.now()*.0004+(p.userData.phase as number))*.0015; p.rotation.x+=.002;p.rotation.y+=.001;});}renderer.render(scene,camera);};
    animate();
    return()=>{cancelAnimationFrame(frame);observer.disconnect();el.removeEventListener('pointermove',move);ring.geometry.dispose();ring2.geometry.dispose();gem.geometry.dispose();geo.dispose();[gold,rose,gem.material].forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove();};
  },[]);
  return <div className="hero-three-scene" ref={host} aria-hidden="true"/>;
}
