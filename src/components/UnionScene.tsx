import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// One canvas over the Sacred Union card. 1 world unit = 1 CSS pixel at z=0,
// so the rings can sit exactly where the static seal is in the layout.
export default function UnionScene() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    const card = el?.parentElement;
    if (!el || !card) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }); }
    catch { return; } // the CSS seal stays visible without WebGL
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    card.classList.add('has-scene');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 10, 6000);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, 0.04);
    scene.environment = environment.texture;
    const key = new THREE.DirectionalLight(0xfff0d6, 2);
    key.position.set(-1, 1.4, 2);
    scene.add(key);

    // Interlocking wedding rings, one with a small stone.
    const gold = new THREE.MeshStandardMaterial({ color: 0xd9ad5b, metalness: 1, roughness: 0.2 });
    const stone = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.1, roughness: 0, clearcoat: 1, envMapIntensity: 2.5, flatShading: true });
    const ringGeometry = new THREE.TorusGeometry(25, 3.6, 24, 96);
    const stoneGeometry = new THREE.OctahedronGeometry(6.5);
    const rings = new THREE.Group();
    const left = new THREE.Mesh(ringGeometry, gold);
    left.position.x = -15;
    left.rotation.y = 0.45;
    const right = new THREE.Mesh(ringGeometry, gold);
    right.position.x = 15;
    right.rotation.set(0.5, -0.6, 0);
    const gem = new THREE.Mesh(stoneGeometry, stone);
    gem.position.y = 30;
    right.add(gem);
    rings.add(left, right);
    rings.visible = Boolean(card.querySelector('.union-seal'));
    scene.add(rings);

    // Curved petal shape, instanced so all petals cost one draw call.
    const shape = new THREE.Shape();
    shape.moveTo(0, -8);
    shape.bezierCurveTo(9, -4, 7, 8, 0, 9);
    shape.bezierCurveTo(-7, 8, -9, -4, 0, -8);
    const petalGeometry = new THREE.ShapeGeometry(shape, 8);
    const points = petalGeometry.getAttribute('position');
    for (let n = 0; n < points.count; n++) points.setZ(n, (points.getX(n) ** 2) / 22);
    petalGeometry.computeVertexNormals();
    const petalMaterial = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    const petalCount = 22;
    const petals = new THREE.InstancedMesh(petalGeometry, petalMaterial, petalCount);
    const tints = [0xa5263d, 0xe58a1f, 0xd9566b, 0xf2b43c].map(color => new THREE.Color(color));
    const seeds = Array.from({ length: petalCount }, (_, n) => {
      petals.setColorAt(n, tints[n % tints.length]);
      // Petals stay near the left and right edges so they do not cross the text.
      const side = n % 2 ? 1 : -1;
      return { x: side * (0.34 + Math.random() * 0.15), y: Math.random(), speed: 14 + Math.random() * 20, phase: Math.random() * 6.28, size: 0.65 + Math.random() * 0.6 };
    });
    scene.add(petals);

    const dustCount = 90;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSeeds = Array.from({ length: dustCount }, () => ({ x: Math.random() - 0.5, y: Math.random(), phase: Math.random() * 6.28 }));
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMaterial = new THREE.PointsMaterial({ color: 0xc99a45, size: 2.4, transparent: true, opacity: 0.7, depthWrite: false });
    const dust = new THREE.Points(dustGeometry, dustMaterial);
    dust.frustumCulled = false;
    scene.add(dust);

    let width = 1, height = 1, ringY = 0;
    const resize = () => {
      width = Math.max(1, el.clientWidth);
      height = Math.max(1, el.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = height / 2 / Math.tan(THREE.MathUtils.degToRad(15));
      camera.updateProjectionMatrix();
      const seal = card.querySelector<HTMLElement>('.union-seal');
      if (seal) ringY = height / 2 - (seal.offsetTop + seal.offsetHeight / 2);
      rings.position.y = ringY;
    };

    const dummy = new THREE.Object3D();
    let pointerX = 0, pointerY = 0;
    const draw = (time: number) => {
      rings.rotation.y += (pointerX * 0.9 + Math.sin(time * 0.6) * 0.45 - rings.rotation.y) * 0.05;
      rings.rotation.x += (pointerY * 0.6 + Math.sin(time * 0.4) * 0.12 - rings.rotation.x) * 0.05;
      rings.position.y = ringY + Math.sin(time * 1.1) * 3;
      gem.rotation.y = time;
      seeds.forEach((seed, n) => {
        const fall = (seed.y * height + time * seed.speed) % (height + 40);
        dummy.position.set(seed.x * width + Math.sin(time * 0.7 + seed.phase) * 14, height / 2 + 20 - fall, 20);
        dummy.rotation.set(time * 0.8 + seed.phase, time * 0.5 + seed.phase, Math.sin(time + seed.phase));
        dummy.scale.setScalar(seed.size);
        dummy.updateMatrix();
        petals.setMatrixAt(n, dummy.matrix);
      });
      petals.instanceMatrix.needsUpdate = true;
      dustSeeds.forEach((seed, n) => {
        const rise = (seed.y * height + time * 9) % height;
        dustPositions[n * 3] = seed.x * width + Math.sin(time * 0.5 + seed.phase) * 8;
        dustPositions[n * 3 + 1] = rise - height / 2;
      });
      dustGeometry.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    };

    resize();
    const observer = new ResizeObserver(() => { resize(); if (reduced) draw(2); });
    observer.observe(el);

    let frame = 0, visible = true, elapsed = 0, last = performance.now();
    const loop = (now: number) => {
      elapsed += Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(elapsed);
      frame = visible ? requestAnimationFrame(loop) : 0;
    };
    // Stop rendering entirely while the card is off screen.
    const sight = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible && !frame && !reduced) { last = performance.now(); frame = requestAnimationFrame(loop); }
    });
    const move = (event: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      pointerX = (event.clientX - rect.left) / rect.width - 0.5;
      pointerY = (event.clientY - rect.top) / rect.height - 0.5;
    };
    const leave = () => { pointerX = 0; pointerY = 0; };
    if (reduced) draw(2);
    else {
      sight.observe(el);
      card.addEventListener('pointermove', move, { passive: true });
      card.addEventListener('pointerleave', leave);
      frame = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sight.disconnect();
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerleave', leave);
      card.classList.remove('has-scene');
      [ringGeometry, stoneGeometry, petalGeometry, dustGeometry].forEach(geometry => geometry.dispose());
      [gold, stone, petalMaterial, dustMaterial].forEach(material => material.dispose());
      petals.dispose();
      environment.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);
  return <div className="union-scene" ref={host} aria-hidden="true"/>;
}
