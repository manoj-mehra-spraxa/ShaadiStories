import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type Props = { theme: string; compact?: boolean };

export default function ThreeDecor({ theme, compact = false }: Props) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }); }
    catch { return; }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0, 0);
    node.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
    camera.position.z = 10;
    const group = new THREE.Group(); scene.add(group);
    const palette: Record<string, number[]> = {
      royal: [0xc9a36e, 0x8c3948, 0xf1d9b8],
      blush: [0xd49aa0, 0xb77b83, 0xe8c9bd],
      minimal: [0xaaa58f, 0x777765, 0xd8d2c4],
      marigold: [0xe0a52f, 0xb87919, 0xf4d58c],
    };
    const colors = palette[theme] || palette.royal;
    const meshes: THREE.Mesh[] = [];
    for (let n = 0; n < (compact ? 8 : 20); n++) {
      const geometry = n % 2 ? new THREE.OctahedronGeometry(.1 + Math.random() * .08) : new THREE.TorusGeometry(.1 + Math.random() * .1, .018, 5, 18);
      const material = new THREE.MeshBasicMaterial({ color: colors[n % colors.length], transparent: true, opacity: .42, wireframe: n % 4 === 0 });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set((Math.random() - .5) * 8, (Math.random() - .5) * 10, (Math.random() - .5) * 2);
      mesh.userData.speed = .5 + Math.random();
      group.add(mesh); meshes.push(mesh);
    }
    const haloMaterial = new THREE.MeshBasicMaterial({ color: colors[0], transparent: true, opacity: .16 });
    const halo = new THREE.Mesh(new THREE.TorusGeometry(2.5, .014, 5, 90), haloMaterial);
    halo.position.set(0, 3.1, -.5); group.add(halo);
    let px = 0, py = 0, frame = 0;
    const resize = () => {
      const rect = node.getBoundingClientRect();
      renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height), false);
      camera.aspect = Math.max(1, rect.width) / Math.max(1, rect.height);
      camera.position.z = Math.max(8, rect.width / 90);
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize); observer.observe(node);
    const move = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      px = ((event.clientX - rect.left) / rect.width - .5) * .6;
      py = ((event.clientY - rect.top) / rect.height - .5) * .4;
    };
    const leave = () => { px = 0; py = 0; };
    node.addEventListener('pointermove', move, { passive: true });
    node.addEventListener('pointerleave', leave);
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!reduced) {
        group.rotation.y += (px - group.rotation.y) * .02;
        group.rotation.x += (-py - group.rotation.x) * .02;
        meshes.forEach(mesh => { const speed = mesh.userData.speed as number; mesh.rotation.x += .001 * speed; mesh.rotation.y += .0015 * speed; });
        halo.rotation.z += .0006;
      }
      renderer.render(scene, camera);
    };
    animate();
    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      node.removeEventListener('pointermove', move); node.removeEventListener('pointerleave', leave);
      meshes.forEach(mesh => { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); });
      halo.geometry.dispose(); haloMaterial.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, [theme, compact]);
  return <div className={`three-invite-layer ${compact ? 'three-compact' : ''}`} ref={host} aria-hidden="true" />;
}
