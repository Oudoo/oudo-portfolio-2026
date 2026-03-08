/* ═══════════════════════════════════════════════════════════════
   FLUID METALLIC SPHERE — Custom GLSL ShaderMaterial
   ═══════════════════════════════════════════════════════════════ */

import * as THREE from 'three';
import { getScene, mouse, onRender, scrollProgress } from './scene.js';

// ── GLSL Shaders ──
const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uDistortion;
  uniform vec2 uMouse;
  uniform float uScrollMorph;

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vDisplacement;

  //
  // Simplex 3D noise
  //
  vec4 permute(vec4 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0/7.0;
    vec3  ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  void main() {
    vNormal = normal;
    vPosition = position;

    // Layered noise displacement
    float noise1 = snoise(position * 1.5 + uTime * 0.3) * 0.35;
    float noise2 = snoise(position * 3.0 + uTime * 0.5) * 0.15;
    float noise3 = snoise(position * 6.0 + uTime * 0.8) * 0.05;

    // Mouse influence
    float mouseInfluence = smoothstep(1.5, 0.0, length(uMouse - position.xy * 0.5)) * 0.15;

    // Scroll morph — intensity grows as user scrolls
    float scrollNoise = snoise(position * 2.0 + uTime * 0.2 + uScrollMorph * 3.0) * uScrollMorph * 0.3;

    float displacement = (noise1 + noise2 + noise3 + mouseInfluence + scrollNoise) * uDistortion;
    vDisplacement = displacement;

    vec3 newPosition = position + normal * displacement;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;
  uniform float uScrollMorph;

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vDisplacement;

  void main() {
    // Fresnel rim-light
    vec3 viewDir = normalize(cameraPosition - vPosition);
    float fresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 3.0);

    // Iridescent color mixing based on normal + displacement
    float colorMix = vNormal.x * 0.5 + 0.5 + vDisplacement * 2.0;
    float colorShift = sin(uTime * 0.3 + vPosition.y * 2.0) * 0.5 + 0.5;

    vec3 col = mix(uColor1, uColor2, colorMix);
    col = mix(col, uColor3, colorShift * 0.4 + uScrollMorph * 0.3);

    // Add rim glow
    col += fresnel * mix(uColor2, uColor3, 0.5) * 0.8;

    // Subtle specular highlight
    vec3 lightDir = normalize(vec3(1.0, 1.0, 2.0));
    float spec = pow(max(dot(reflect(-lightDir, vNormal), viewDir), 0.0), 32.0);
    col += spec * 0.5;

    // Depth fog for z-axis feeling
    float depth = smoothstep(0.0, 8.0, length(vPosition));

    gl_FragColor = vec4(col, 0.85 - depth * 0.15);
  }
`;

let mesh;
let uniforms;
let targetRotX = 0, targetRotY = 0;

export function createSphere() {
  const scene = getScene();
  if (!scene) return;

  const geometry = new THREE.IcosahedronGeometry(1.4, 64);

  uniforms = {
    uTime: { value: 0 },
    uDistortion: { value: 1.0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uScrollMorph: { value: 0 },
    uColor1: { value: new THREE.Color('#6c5ce7') },
    uColor2: { value: new THREE.Color('#00cec9') },
    uColor3: { value: new THREE.Color('#fd79a8') }
  };

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  // Render callback
  onRender((elapsed) => {
    if (!uniforms || !mesh) return;

    uniforms.uTime.value = elapsed;
    uniforms.uMouse.value.set(mouse.nx * 0.5, mouse.ny * 0.5);
    uniforms.uScrollMorph.value = scrollProgress;

    // Smooth mouse-tracking rotation
    targetRotY += (mouse.nx * 0.3 - targetRotY) * 0.05;
    targetRotX += (mouse.ny * 0.2 - targetRotX) * 0.05;
    mesh.rotation.y = targetRotY + elapsed * 0.1;
    mesh.rotation.x = targetRotX;

    // Fade out sphere as user scrolls past hero (~15% of page = hero ends)
    // Clamp so sphere becomes invisible by scrollProgress 0.18
    const fadeOut = Math.max(0, 1.0 - scrollProgress * 6.0);
    mesh.material.opacity = fadeOut;
    mesh.visible = fadeOut > 0.01;

    // Scale based on scroll
    const scale = 1.0 - scrollProgress * 0.5;
    mesh.scale.setScalar(Math.max(scale, 0.2));

    // Push sphere far back as user scrolls
    mesh.position.z = -scrollProgress * 8;
    mesh.position.y = scrollProgress * -2;
  });
}

export function getSphere() { return mesh; }
