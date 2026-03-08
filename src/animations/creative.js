/* ═══════════════════════════════════════════════════════════════
   CREATIVE SECTION — Carousel, hover-previews, stats counter
   ═══════════════════════════════════════════════════════════════ */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { leadershipData, creativeWorks } from '../data/projects.js';

gsap.registerPlugin(ScrollTrigger);

export function initCreativeAnimations() {
    populateLeadership();
    populateCarousel();
    initCarouselScroll();
    initStatsCounter();
    initSectionHeaders();
}

function populateLeadership() {
    const container = document.getElementById('leadership-cards');
    if (!container) return;

    leadershipData.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'leadership-card glass-card';
        card.innerHTML = `
      <span class="leadership-card__badge leadership-card__badge--${item.badgeClass}">${item.badge}</span>
      <h3 class="leadership-card__title">${item.title}</h3>
      <p class="leadership-card__desc">${item.desc}</p>
    `;
        container.appendChild(card);
    });

    gsap.utils.toArray('.leadership-card').forEach((card, i) => {
        gsap.to(card, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            delay: i * 0.1,
            scrollTrigger: { trigger: card, start: 'top 85%' }
        });
    });
}

function populateCarousel() {
    const carousel = document.getElementById('creative-carousel');
    if (!carousel) return;

    creativeWorks.forEach((work) => {
        const card = document.createElement('div');
        card.className = 'creative-card';
        card.innerHTML = `
      <div class="creative-card__media">
        <img class="creative-card__img" src="${work.thumb}" alt="${work.title}" loading="lazy" />
        <div class="creative-card__overlay">
          <div class="creative-card__play">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><polygon points="5 3 19 12 5 21"/></svg>
          </div>
        </div>
      </div>
      <div class="creative-card__info">
        <h4 class="creative-card__title">${work.title}</h4>
        <span class="creative-card__type">${work.type}</span>
      </div>
    `;
        carousel.appendChild(card);
    });
}

function initCarouselScroll() {
    const carousel = document.getElementById('creative-carousel');
    if (!carousel) return;

    // Animate cards in
    gsap.utils.toArray('.creative-card').forEach((card, i) => {
        gsap.to(card, {
            opacity: 1,
            scale: 1,
            duration: 0.8,
            ease: 'power3.out',
            delay: i * 0.08,
            scrollTrigger: { trigger: '.creative__carousel-wrap', start: 'top 85%' }
        });
    });

    // Horizontal scroll via GSAP
    const cards = carousel.querySelectorAll('.creative-card');
    if (cards.length === 0) return;

    const totalScroll = carousel.scrollWidth - carousel.parentElement.clientWidth;

    if (totalScroll > 0) {
        gsap.to(carousel, {
            x: -totalScroll,
            ease: 'none',
            scrollTrigger: {
                trigger: '.creative__carousel-wrap',
                start: 'top 60%',
                end: `+=${totalScroll}`,
                scrub: 1,
                pin: false,
            }
        });
    }
}

function initStatsCounter() {
    gsap.utils.toArray('.stat').forEach((stat, i) => {
        gsap.to(stat, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            delay: i * 0.15,
            scrollTrigger: { trigger: '.creative__stats', start: 'top 90%' }
        });
    });

    // Animate counter numbers
    document.querySelectorAll('.stat__value').forEach((el) => {
        const target = parseInt(el.dataset.target, 10);
        const obj = { val: 0 };
        gsap.to(obj, {
            val: target,
            duration: 2,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: el,
                start: 'top 90%',
            },
            onUpdate: () => {
                el.textContent = Math.round(obj.val);
            }
        });
    });
}

function initSectionHeaders() {
    gsap.utils.toArray('#creative .section__number, #creative .section__title, #creative .section__desc').forEach((el, i) => {
        gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            delay: i * 0.1,
            scrollTrigger: { trigger: '#creative', start: 'top 80%' }
        });
    });
}
