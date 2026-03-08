/* ═══════════════════════════════════════════════════════════════
   HERO ANIMATIONS — Kinetic typography, CTA, warp transition
   ═══════════════════════════════════════════════════════════════ */

import gsap from 'gsap';

export function initHeroAnimations() {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    // Kinetic title reveal (words slide up from behind mask)
    tl.to('.hero__title-word', {
        y: 0,
        duration: 1.4,
        stagger: 0.12,
        ease: 'expo.out'
    }, 0.3);

    // Label fade in
    tl.to('.hero__label', {
        opacity: 1,
        duration: 0.8,
        ease: 'power2.out'
    }, 0.1);

    // Subtitle words stagger
    tl.to('.hero__subtitle-word', {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power3.out'
    }, 1.0);

    // Tagline
    tl.to('.hero__tagline', {
        opacity: 0.6,
        y: 0,
        duration: 0.7,
        ease: 'power2.out'
    }, 1.4);

    // CTA button
    tl.to('.hero__cta', {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out'
    }, 1.6);

    // ── Magnetic hover on CTA ──
    const cta = document.getElementById('enter-btn');
    if (cta) {
        cta.addEventListener('mousemove', (e) => {
            const rect = cta.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            gsap.to(cta, {
                x: x * 0.25,
                y: y * 0.25,
                duration: 0.4,
                ease: 'power2.out'
            });
        });

        cta.addEventListener('mouseleave', () => {
            gsap.to(cta, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
        });

        // Warp-speed click
        cta.addEventListener('click', () => {
            // Flash overlay
            const overlay = document.createElement('div');
            overlay.style.cssText = `
        position: fixed; inset: 0; z-index: 9999;
        background: radial-gradient(circle at center, rgba(108,92,231,0.4) 0%, transparent 70%);
        pointer-events: none; opacity: 0;
      `;
            document.body.appendChild(overlay);

            gsap.timeline()
                .to(overlay, { opacity: 1, duration: 0.3, ease: 'power2.in' })
                .to(overlay, { opacity: 0, duration: 0.8, ease: 'power2.out' })
                .then(() => overlay.remove());

            // Smooth scroll to projects section
            const projects = document.getElementById('projects');
            if (projects) {
                projects.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }
}

export function initCursorGlow() {
    const glow = document.getElementById('cursor-glow');
    if (!glow || window.innerWidth < 768) return;

    let mx = 0, my = 0;
    let cx = 0, cy = 0;

    window.addEventListener('mousemove', (e) => {
        mx = e.clientX;
        my = e.clientY;
    }, { passive: true });

    function animate() {
        cx += (mx - cx) * 0.08;
        cy += (my - cy) * 0.08;
        glow.style.transform = `translate(${cx - 300}px, ${cy - 300}px)`;
        requestAnimationFrame(animate);
    }
    animate();
}
