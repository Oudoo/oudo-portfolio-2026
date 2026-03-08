/* ═══════════════════════════════════════════════════════════════
   THREE.JS SCENE — Core Setup
   ═══════════════════════════════════════════════════════════════ */

import * as THREE from 'three';

let renderer, scene, camera;
let raf;
let onRenderCallbacks = [];
let isDestroyed = false;

export const mouse = { x: 0, y: 0, nx: 0, ny: 0 }; // nx/ny = normalized -1 to 1
export let scrollProgress = 0;
export let isMobile = false;

export function initScene() {
    isMobile = window.innerWidth < 768;
    if (isMobile) return null;

    const canvas = document.getElementById('webgl-canvas');
    if (!canvas) return null;

    renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(
        50,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.z = 5;

    // Mouse tracking
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return { renderer, scene, camera };
}

function onMouseMove(e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.nx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ny = -(e.clientY / window.innerHeight) * 2 + 1;
}

function onResize() {
    if (!renderer || !camera) return;
    const wasMobile = isMobile;
    isMobile = window.innerWidth < 768;

    if (isMobile && !wasMobile) {
        // switched TO mobile → hide canvas
        renderer.domElement.style.display = 'none';
        return;
    } else if (!isMobile && wasMobile) {
        renderer.domElement.style.display = 'block';
    }

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

export function setScrollProgress(val) {
    scrollProgress = val;
}

export function onRender(cb) {
    onRenderCallbacks.push(cb);
}

export function startRenderLoop() {
    if (isMobile || isDestroyed) return;

    const clock = new THREE.Clock();

    function loop() {
        if (isDestroyed) return;
        raf = requestAnimationFrame(loop);

        const elapsed = clock.getElapsedTime();
        const delta = clock.getDelta();

        for (const cb of onRenderCallbacks) {
            cb(elapsed, delta);
        }

        renderer.render(scene, camera);
    }

    loop();
}

export function getScene() { return scene; }
export function getCamera() { return camera; }
export function getRenderer() { return renderer; }

export function destroy() {
    isDestroyed = true;
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('resize', onResize);
    if (renderer) renderer.dispose();
}
