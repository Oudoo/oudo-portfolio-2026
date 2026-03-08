/* ═══════════════════════════════════════════════════════════════
   FOOTER ANIMATIONS — Black hole vortex & contact form reveal
   ═══════════════════════════════════════════════════════════════ */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initFooterAnimations() {
    // Vortex rings spin + scale in
    const rings = document.querySelectorAll('.vortex__ring');
    rings.forEach((ring, i) => {
        gsap.to(ring, {
            opacity: 0.3 - i * 0.08,
            scale: 1,
            rotation: 360 * (i % 2 === 0 ? 1 : -1),
            duration: 2,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: '#contact',
                start: 'top 70%',
            }
        });

        // Continuous slow rotation
        gsap.to(ring, {
            rotation: `+=${360 * (i % 2 === 0 ? 1 : -1)}`,
            duration: 20 + i * 5,
            repeat: -1,
            ease: 'none'
        });
    });

    // Black hole suction — elements scale down to center as user scrolls to bottom
    ScrollTrigger.create({
        trigger: '#contact',
        start: 'top 50%',
        end: 'top 20%',
        scrub: 1,
        onUpdate: (self) => {
            const p = self.progress;
            rings.forEach((ring, i) => {
                const s = 1 - p * (0.3 + i * 0.1);
                gsap.set(ring, { scale: Math.max(s, 0.3) });
            });
        }
    });

    // Content fade in
    gsap.to('.contact__content', {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '#contact',
            start: 'top 60%',
        }
    });

    // Form submit handler (prevent default, show success)
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = document.getElementById('submit-btn');
            if (btn) {
                const origText = btn.innerHTML;
                btn.innerHTML = '<span>Message Sent ✓</span>';
                btn.style.pointerEvents = 'none';
                setTimeout(() => {
                    btn.innerHTML = origText;
                    btn.style.pointerEvents = '';
                    form.reset();
                }, 2500);
            }
        });
    }
}
