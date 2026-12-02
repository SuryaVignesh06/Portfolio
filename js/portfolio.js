(() => {
  'use strict';
  const data = window.portfolioData;
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const certsHost = document.querySelector('#all-certificates, #featured-certificates');

  if (certsHost && data?.certificates?.length) {
    if (certsHost.id === 'all-certificates') {
      certsHost.innerHTML = data.certificates.map(cert => `
        <article class="certificate-card">
          ${cert.image ? `<div class="certificate-card__thumb"><img src="${escape(cert.image)}" alt="${escape(cert.title)} (${escape(cert.platform || '')})" loading="lazy"></div>` : ''}
          <span class="meta">${escape(cert.platform || (cert.url === '#' ? 'In progress' : 'Certificate'))}</span>
          <h2>${escape(cert.title)}</h2>
          <p>${escape(cert.description)}</p>
          ${cert.url === '#' ? '<span class="pending">Certificate coming soon</span>' : `<a class="text-link" href="${escape(cert.url)}" target="_blank" rel="noopener noreferrer">View certificate ↗</a>`}
        </article>`).join('');
    } else {
      const realCerts = data.certificates.filter(c => c.image);
      initVerticalCertStack(certsHost, realCerts.length ? realCerts : data.certificates);
    }
  }

  function initVerticalCertStack(host, entries) {
    const AUTO_MS = 5000;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const count = entries.length;
    let activeIdx = 0;
    let inView = false;
    let isHovered = false;
    let autoTimer = 0;

    host.className = 'cert-stack';
    host.setAttribute('role', 'region');
    host.setAttribute('aria-roledescription', 'carousel');
    host.setAttribute('aria-label', 'Certificates showcase');
    host.tabIndex = 0;

    host.innerHTML = `
      <div class="cert-stack__corner cert-stack__corner--tl" aria-hidden="true">
        <span class="cert-stack__rule"></span>
        <span>VERIFIED</span>
        <span>CREDENTIALS</span>
        <span>AI · DESIGN</span>
        <span>WEB DEV</span>
      </div>
      <div class="cert-stack__corner cert-stack__corner--tr" aria-hidden="true">
        <span>EST.</span>
        <span>2026</span>
        <span class="cert-stack__rule"></span>
      </div>

      <div class="cert-stack__layout">
        <aside class="cert-stack__info" aria-live="polite">
          <div class="cert-stack__index-row">
            <span class="cert-stack__index">01</span>
            <span class="cert-stack__total meta">/ ${String(count).padStart(2, '0')}</span>
          </div>
          <span class="cert-stack__divider" aria-hidden="true"></span>
          <span class="cert-stack__platform meta"></span>
          <h3 class="cert-stack__title"></h3>
          <p class="cert-stack__desc"></p>
        </aside>

        <div class="cert-stack__center">
          <button type="button" class="cert-stack__nav cert-stack__nav--prev" aria-label="Previous certificate">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="18 15 12 9 6 15"></polyline>
            </svg>
          </button>

          <div class="cert-stack__stage" role="list" aria-label="Certificate cards">
            ${entries.map((cert, idx) => `
              <div class="cert-stack__card" role="listitem" data-idx="${idx}" tabindex="-1" aria-label="${escape(cert.title)} — ${escape(cert.platform || '')}">
                <div class="cert-stack__frame">
                  <img src="${escape(cert.image)}" alt="${escape(cert.title)} certificate from ${escape(cert.platform || '')}" loading="eager" decoding="async" draggable="false">
                  <span class="cert-stack__open-badge" aria-hidden="true">Open certificate ↗</span>
                </div>
              </div>
            `).join('')}
          </div>

          <button type="button" class="cert-stack__nav cert-stack__nav--next" aria-label="Next certificate">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
        </div>

        <aside class="cert-stack__aside">
          <div class="cert-stack__aside-block">
            <span class="cert-stack__vline" aria-hidden="true"></span>
            <div class="cert-stack__meta-list">
              <div>
                <span class="cert-stack__meta-label">Platform</span>
                <strong class="cert-stack__meta-val" data-field="platform"></strong>
              </div>
              <div>
                <span class="cert-stack__meta-label">Credential</span>
                <strong class="cert-stack__meta-val" data-field="type"></strong>
              </div>
              <div>
                <span class="cert-stack__meta-label">Issued</span>
                <strong class="cert-stack__meta-val" data-field="date"></strong>
              </div>
            </div>
          </div>

          <div class="cert-stack__controls">
            <div class="cert-stack__timer" aria-hidden="true">
              <span class="cert-stack__timer-label meta">AUTO · 5S</span>
              <span class="cert-stack__timer-track"><i></i></span>
            </div>
            <a class="cert-stack__cta text-link" href="#" target="_blank" rel="noopener noreferrer">View full certificate ↗</a>
          </div>
        </aside>
      </div>

      <div class="cert-stack__corner cert-stack__corner--br" aria-hidden="true">
        <span>CERTIFICATES</span>
        <span>SCROLL · CLICK</span>
        <span>HOVER · 5S</span>
        <span class="cert-stack__rule"></span>
      </div>
    `;

    const cards = [...host.querySelectorAll('.cert-stack__card')];
    const indexEl = host.querySelector('.cert-stack__index');
    const platformEl = host.querySelector('.cert-stack__platform');
    const titleEl = host.querySelector('.cert-stack__title');
    const descEl = host.querySelector('.cert-stack__desc');
    const infoEl = host.querySelector('.cert-stack__info');
    const metaPlatform = host.querySelector('[data-field="platform"]');
    const metaType = host.querySelector('[data-field="type"]');
    const metaDate = host.querySelector('[data-field="date"]');
    const ctaEl = host.querySelector('.cert-stack__cta');
    const timerBar = host.querySelector('.cert-stack__timer-track i');
    const prevBtn = host.querySelector('.cert-stack__nav--prev');
    const nextBtn = host.querySelector('.cert-stack__nav--next');
    const stageEl = host.querySelector('.cert-stack__stage');

    function signedOffset(idx, current) {
      let diff = idx - current;
      const half = Math.floor(count / 2);
      if (diff > half) diff -= count;
      if (diff < -half) diff += count;
      return diff;
    }

    function restartTimer() {
      clearInterval(autoTimer);
      if (timerBar) {
        timerBar.style.animation = 'none';
        void timerBar.offsetWidth;
      }
      if (!inView || isHovered || reduced.matches || count <= 1) return;
      if (timerBar) {
        timerBar.style.animation = `cert-auto-progress ${AUTO_MS}ms linear forwards`;
      }
      autoTimer = setInterval(() => {
        goTo(activeIdx + 1, false);
      }, AUTO_MS);
    }

    function updateCards() {
      cards.forEach((card, idx) => {
        const off = signedOffset(idx, activeIdx);
        let slot = 'hidden';
        if (off === 0) slot = '0';
        else if (off === -1) slot = '-1';
        else if (off === -2) slot = '-2';
        else if (off === 1) slot = '1';
        else if (off === 2) slot = '2';
        else if (off < -2) slot = 'far-top';
        else slot = 'far-bottom';

        card.dataset.slot = slot;
        card.setAttribute('aria-current', off === 0 ? 'true' : 'false');
        card.tabIndex = Math.abs(off) <= 2 ? 0 : -1;
      });
    }

    function updateMeta(animateText = true) {
      const cert = entries[activeIdx];
      if (!cert) return;

      const apply = () => {
        indexEl.textContent = String(activeIdx + 1).padStart(2, '0');
        platformEl.textContent = cert.platform || 'Credential';
        titleEl.textContent = cert.title;
        descEl.textContent = cert.description;
        metaPlatform.textContent = cert.platform || 'Verified';
        metaType.textContent = cert.type || 'Certificate';
        metaDate.textContent = cert.date || '2026';

        if (cert.url && cert.url !== '#') {
          ctaEl.href = cert.url;
          ctaEl.hidden = false;
        } else {
          ctaEl.hidden = true;
        }
      };

      if (animateText && !reduced.matches) {
        infoEl.classList.add('is-swapping');
        setTimeout(() => {
          apply();
          infoEl.classList.remove('is-swapping');
        }, 140);
      } else {
        apply();
      }
    }

    function goTo(nextIdx, resetTimer = true) {
      activeIdx = ((nextIdx % count) + count) % count;
      updateCards();
      updateMeta(true);
      if (resetTimer) {
        restartTimer();
      } else if (timerBar && !isHovered && !reduced.matches) {
        timerBar.style.animation = 'none';
        void timerBar.offsetWidth;
        timerBar.style.animation = `cert-auto-progress ${AUTO_MS}ms linear forwards`;
      }
    }

    prevBtn.addEventListener('click', () => goTo(activeIdx - 1, true));
    nextBtn.addEventListener('click', () => goTo(activeIdx + 1, true));

    cards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        if (idx === activeIdx) {
          const cert = entries[idx];
          if (cert?.url && cert.url !== '#') {
            window.open(cert.url, '_blank', 'noopener,noreferrer');
          }
        } else {
          goTo(idx, true);
        }
      });
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });
    });

    host.addEventListener('keydown', e => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(activeIdx - 1, true);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(activeIdx + 1, true);
      }
    });

    // Touch swipe up / down inside the stage
    let touchStartY = null;
    stageEl.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return;
      touchStartY = e.clientY;
    });
    stageEl.addEventListener('pointerup', e => {
      if (touchStartY === null || e.pointerType === 'mouse') return;
      const dy = e.clientY - touchStartY;
      touchStartY = null;
      if (Math.abs(dy) > 36) {
        goTo(dy < 0 ? activeIdx + 1 : activeIdx - 1, true);
      }
    });

    stageEl.addEventListener('mouseenter', () => {
      isHovered = true;
      clearInterval(autoTimer);
      if (timerBar) timerBar.style.animationPlayState = 'paused';
    });
    stageEl.addEventListener('mouseleave', () => {
      isHovered = false;
      if (timerBar) timerBar.style.animationPlayState = 'running';
      restartTimer();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView) restartTimer();
        else {
          clearInterval(autoTimer);
          if (timerBar) timerBar.style.animation = 'none';
        }
      }, { threshold: 0.2 }).observe(host);
    } else {
      inView = true;
      restartTimer();
    }

    reduced.addEventListener?.('change', restartTimer);

    updateCards();
    updateMeta(false);
  }

  // Preserve the existing clean routes into home sections.
  const routeSections = { '/about': 'about', '/skills': 'skills', '/project': 'work', '/certification': 'certificates', '/experience': 'experience' };
  const route = window.location.pathname.replace(/\/$/, '');
  if (!location.hash && routeSections[route]) requestAnimationFrame(() => document.getElementById(routeSections[route])?.scrollIntoView({ behavior: 'instant' }));
})();
