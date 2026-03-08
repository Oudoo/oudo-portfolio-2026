/* ═══════════════════════════════════════════════════════════════
   PROJECTS SECTION ANIMATIONS — Z-axis floating card entrance
   ═══════════════════════════════════════════════════════════════ */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { webProjects } from '../data/projects.js';

gsap.registerPlugin(ScrollTrigger);

export function initProjectCards() {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    // Populate cards
    webProjects.forEach((project, i) => {
        const card = document.createElement('div');
        card.className = 'project-card glass-card';
        card.innerHTML = `
      <div class="project-card__top">
        <div class="project-card__icon">${project.icon}</div>
        <div class="project-card__links">
          ${project.links.map(l => `<a href="${l.url}" class="project-card__link" target="_blank" rel="noopener">${l.label} ↗</a>`).join('')}
        </div>
      </div>
      <h3 class="project-card__title">${project.title}</h3>
      <span class="project-card__role">${project.role}</span>
      <p class="project-card__desc">${project.desc}</p>
    `;
        grid.appendChild(card);
    });

    // Section header animation
    gsap.utils.toArray('#projects .section__number, #projects .section__title, #projects .section__desc').forEach((el, i) => {
        gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            delay: i * 0.1,
            scrollTrigger: {
                trigger: '#projects',
                start: 'top 80%'
            }
        });
    });

    // Cards fly-in from Z-axis
    gsap.utils.toArray('.project-card').forEach((card, i) => {
        gsap.to(card, {
            opacity: 1,
            z: 0,
            rotateX: 0,
            duration: 1,
            ease: 'expo.out',
            delay: i * 0.12,
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
            }
        });
    });
}
