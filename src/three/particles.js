/* ═══════════════════════════════════════════════════════════════
   PARTICLE SYSTEM — Cursor-reactive background star-dust
   ═══════════════════════════════════════════════════════════════ */

import * as THREE from 'three';
import { getScene, mouse, onRender } from './scene.js';

const PARTICLE_COUNT = 800;

export function createParticles() {
  const scene = getScene();
  if (!scene) return;

  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const velocities = new Float32Array(PARTICLE_COUNT * 3);
  const sizes = new Float32Array(PARTICLE_COUNT);
  const opacities = new Float32Array(PARTICLE_COUNT);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 20;
    positions[i3 + 1] = (Math.random() - 0.5) * 20;
    positions[i3 + 2] = (Math.random() - 0.5) * 15 - 2;

    velocities[i3] = (Math.random() - 0.5) * 0.002;
    velocities[i3 + 1] = (Math.random() - 0.5) * 0.002;
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.001;

    sizes[i] = Math.random() * 2.5 + 0.5;
    opacities[i] = Math.random() * 0.5 + 0.1;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aOpacity', new THREE.BufferAttribute(opacities, 1));

  const vertexShader = /* glsl */ `
    attribute float aSize;
    attribute float aOpacity;
    varying float vOpacity;
    uniform float uTime;

    void main() {
      vOpacity = aOpacity;
      vec3 pos = position;
      pos.y += sin(uTime * 0.2 + position.x * 0.5) * 0.1;
      pos.x += cos(uTime * 0.15 + position.z * 0.3) * 0.08;

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_PointSize = aSize * (200.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;
    }
  `;

  const fragmentShader = /* glsl */ `
    varying float vOpacity;

    void main() {
      float dist = length(gl_PointCoord - vec2(0.5));
      if (dist > 0.5) discard;
      float alpha = smoothstep(0.5, 0.0, dist) * vOpacity;
      gl_FragColor = vec4(0.7, 0.75, 1.0, alpha * 0.4);
    }
  `;

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 }
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  // Mouse repulsion
  const mouseVec3 = new THREE.Vector3();

  onRender((elapsed) => {
    material.uniforms.uTime.value = elapsed;

    // Soft drift
    const posArr = geometry.attributes.position.array;
    mouseVec3.set(mouse.nx * 4, mouse.ny * 4, 0);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;

      // Apply base velocity
      posArr[i3] += velocities[i3];
      posArr[i3 + 1] += velocities[i3 + 1];
      posArr[i3 + 2] += velocities[i3 + 2];

      // Mouse repulsion
      const dx = posArr[i3] - mouseVec3.x;
      const dy = posArr[i3 + 1] - mouseVec3.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 2.5) {
        const force = (2.5 - dist) * 0.003;
        posArr[i3] += dx * force;
        posArr[i3 + 1] += dy * force;
      }

      // Wrap boundaries
      if (posArr[i3] > 10) posArr[i3] = -10;
      if (posArr[i3] < -10) posArr[i3] = 10;
      if (posArr[i3 + 1] > 10) posArr[i3 + 1] = -10;
      if (posArr[i3 + 1] < -10) posArr[i3 + 1] = 10;
    }

    geometry.attributes.position.needsUpdate = true;
  });
}
