/* ═══════════════════════════════════════════════════════════════
   MAIN ENTRY — Boots everything up
   ═══════════════════════════════════════════════════════════════ */

import './styles/index.css';
import './styles/sections.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { initScene, isMobile, setScrollProgress, startRenderLoop } from './three/scene.js';
import { createSphere } from './three/sphere.js';
import { createParticles } from './three/particles.js';
import { initNodeNetwork } from './three/nodes.js';

import { initHeroAnimations, initCursorGlow } from './animations/hero.js';
import { initProjectCards } from './animations/projects.js';
import { initSystemsAnimations } from './animations/systems.js';
import { initCreativeAnimations } from './animations/creative.js';
import { initFooterAnimations } from './animations/footer.js';

gsap.registerPlugin(ScrollTrigger);

// ── Lenis Smooth Scroll ──
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    smoothWheel: true,
});

// Sync Lenis with GSAP ticker
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// Track scroll progress (0-1) for 3D scene
lenis.on('scroll', ({ progress }) => {
    setScrollProgress(progress);
});

// ── Initialize everything ──
function init() {
    // Three.js (desktop only)
    const sceneData = initScene();
    if (sceneData) {
        createSphere();
        createParticles();
        startRenderLoop();
    }

    // cursor glow
    initCursorGlow();

    // Section animations
    initHeroAnimations();
    initProjectCards();
    initSystemsAnimations();
    initCreativeAnimations();
    initFooterAnimations();

    // Node network (2D canvas, works on all devices)
    // Initialize when section is near viewport
    const nodesObserver = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting) {
                initNodeNetwork();
                nodesObserver.disconnect();
            }
        },
        { rootMargin: '200px' }
    );
    const systemsSection = document.getElementById('systems');
    if (systemsSection) nodesObserver.observe(systemsSection);
}

// Boot on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
