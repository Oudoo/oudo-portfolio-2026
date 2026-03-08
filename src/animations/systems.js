/* ═══════════════════════════════════════════════════════════════
   SYSTEMS SECTION ANIMATIONS — Node map & tech cards
   ═══════════════════════════════════════════════════════════════ */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { systemsData } from '../data/projects.js';

gsap.registerPlugin(ScrollTrigger);

export function initSystemsAnimations() {
    const cardsContainer = document.getElementById('systems-cards');
    if (!cardsContainer) return;

    // Populate cards
    systemsData.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'system-card glass-card';
        card.innerHTML = `
      <div class="system-card__header">
        <div class="system-card__icon">${item.icon}</div>
        <h3 class="system-card__title">${item.title}</h3>
        <span class="system-card__tag system-card__tag--${item.tagClass}">${item.tag}</span>
      </div>
      <p class="system-card__desc">${item.desc}</p>
      <div class="system-card__tech">
        ${item.tech.map(t => `<span class="tech-tag">${t}</span>`).join('')}
      </div>
    `;
        cardsContainer.appendChild(card);
    });

    // Section header
    gsap.utils.toArray('#systems .section__number, #systems .section__title, #systems .section__desc').forEach((el, i) => {
        gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            delay: i * 0.1,
            scrollTrigger: {
                trigger: '#systems',
                start: 'top 80%'
            }
        });
    });

    // Node map visual parallax
    gsap.to('.systems__visual', {
        y: -30,
        scrollTrigger: {
            trigger: '#systems',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1
        }
    });

    // Cards slide in from right
    gsap.utils.toArray('.system-card').forEach((card, i) => {
        gsap.to(card, {
            opacity: 1,
            x: 0,
            duration: 1,
            ease: 'expo.out',
            delay: i * 0.15,
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
            }
        });
    });
}
