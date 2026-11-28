/**
 * ============================================================================
 * BOT & DOT CHARACTERS CLONE (From Reference Image 2)
 * - Enter Page: Stacked Cluster of 9 Creature Bots
 * - Bottom Nav Bar: Compact, Roaming Dots that wander, think ("...?"), and play!
 * - Real-Time Eye Tracking (Follows Mouse Cursor Everywhere)
 * ============================================================================
 */

(function () {
  'use strict';

  // Thinking messages & questions for the thinking action
  const THINKING_PHRASES = [
    "...?",
    "?",
    "...!",
    "hmm...?",
    "thinking...?",
    "💭",
    "💡",
    "AI...?",
    "9.18...?",
    "VIT...?",
    "Sakhi...?",
    "Wavy's...?"
  ];

  // Vector geometries for individual roaming dots on the navbar
  const DOT_GEOMETRIES = [
    {
      id: 'orange-dot',
      color: '#e6712d',
      name: 'Orange Dot',
      svg: `
        <svg viewBox="0 0 60 60">
          <circle cx="30" cy="30" r="28" fill="#e6712d"/>
          <g class="dot-eyes" id="eye-orange-dot">
            <rect x="20" y="18" width="5.5" height="12" rx="2.5" fill="#fff" transform="rotate(22 22 24)"/>
            <rect x="32" y="18" width="5.5" height="12" rx="2.5" fill="#fff" transform="rotate(22 34 24)"/>
          </g>
        </svg>
      `
    },
    {
      id: 'black-dot',
      color: '#050505',
      name: 'Black Dot',
      svg: `
        <svg viewBox="0 0 60 60">
          <circle cx="30" cy="30" r="28" fill="#08080a"/>
          <path d="M 32,8 A 22,22 0 0,1 48,24" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.4"/>
          <g class="dot-eyes" id="eye-black-dot">
            <rect x="20" y="18" width="5.5" height="12" rx="2.5" fill="#fff" transform="rotate(22 22 24)"/>
            <rect x="32" y="18" width="5.5" height="12" rx="2.5" fill="#fff" transform="rotate(22 34 24)"/>
          </g>
        </svg>
      `
    },
    {
      id: 'amber-dot',
      color: '#ea9b38',
      name: 'Amber Cloud',
      svg: `
        <svg viewBox="0 0 70 60">
          <path d="M 15,45 C 8,36 18,22 30,24 C 34,14 48,14 54,23 C 62,20 68,30 65,42 C 69,50 60,56 50,56 L 20,56 C 10,56 7,50 15,45 Z" fill="#ea9b38"/>
          <g class="dot-eyes" id="eye-amber-dot">
            <rect x="28" y="32" width="5.5" height="12" rx="2.5" fill="#fff"/>
            <rect x="39" y="32" width="5.5" height="12" rx="2.5" fill="#fff"/>
          </g>
        </svg>
      `
    },
    {
      id: 'teal-dot',
      color: '#60b8a7',
      name: 'Teal Squircle',
      svg: `
        <svg viewBox="0 0 60 60">
          <rect x="4" y="4" width="52" height="52" rx="16" fill="#60b8a7"/>
          <g class="dot-eyes" id="eye-teal-dot">
            <rect x="20" y="22" width="5.5" height="13" rx="2.5" fill="#fff"/>
            <rect x="33" y="22" width="5.5" height="13" rx="2.5" fill="#fff"/>
          </g>
        </svg>
      `
    },
    {
      id: 'purple-dot',
      color: '#8c65f5',
      name: 'Purple Cube',
      svg: `
        <svg viewBox="0 0 60 60">
          <g transform="rotate(20 30 30)">
            <rect x="8" y="8" width="44" height="44" rx="14" fill="#8c65f5"/>
            <g class="dot-eyes" id="eye-purple-dot">
              <rect x="21" y="20" width="5.5" height="12" rx="2.5" fill="#fff"/>
              <rect x="33" y="20" width="5.5" height="12" rx="2.5" fill="#fff"/>
            </g>
          </g>
        </svg>
      `
    },
    {
      id: 'pink-dot',
      color: '#e44c99',
      name: 'Pink Triangle',
      svg: `
        <svg viewBox="0 0 60 60">
          <path d="M 30,8 C 34,8 37,12 40,18 L 52,44 C 55,50 51,56 42,56 L 18,56 C 9,56 5,50 8,44 L 20,18 C 23,12 26,8 30,8 Z" fill="#e44c99"/>
          <g class="dot-eyes" id="eye-pink-dot">
            <rect x="23" y="32" width="5" height="11" rx="2.5" fill="#fff"/>
            <rect x="33" y="32" width="5" height="11" rx="2.5" fill="#fff"/>
          </g>
        </svg>
      `
    },
    {
      id: 'blue-dot',
      color: '#4d86f6',
      name: 'Blue Cylinder',
      svg: `
        <svg viewBox="0 0 60 60">
          <g transform="rotate(-10 30 30)">
            <rect x="10" y="6" width="40" height="48" rx="16" fill="#4d86f6"/>
            <g class="dot-eyes" id="eye-blue-dot">
              <circle cx="23" cy="27" r="5" fill="#fff"/>
              <circle cx="37" cy="27" r="5" fill="#fff"/>
            </g>
          </g>
        </svg>
      `
    },
    {
      id: 'grey-dot',
      color: '#777777',
      name: 'Grey Droplet',
      svg: `
        <svg viewBox="0 0 60 60">
          <path d="M 30,10 C 30,10 48,34 48,44 C 48,53 40,58 30,58 C 20,58 12,53 12,44 C 12,34 30,10 30,10 Z" fill="#777777"/>
          <g class="dot-eyes" id="eye-grey-dot">
            <circle cx="26" cy="42" r="3.5" fill="#fff"/>
            <circle cx="34" cy="40" r="2.5" fill="#fff"/>
          </g>
        </svg>
      `
    },
    {
      id: 'brown-dot',
      color: '#8e6844',
      name: 'Brown Sphere',
      svg: `
        <svg viewBox="0 0 60 60">
          <circle cx="30" cy="30" r="28" fill="#8e6844"/>
          <path d="M 32,8 A 22,22 0 0,1 48,24" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.3"/>
          <g class="dot-eyes" id="eye-brown-dot">
            <rect x="20" y="18" width="5.5" height="12" rx="2.5" fill="#fff" transform="rotate(-22 22 24)"/>
            <rect x="32" y="18" width="5.5" height="12" rx="2.5" fill="#fff" transform="rotate(-22 34 24)"/>
          </g>
        </svg>
      `
    }
  ];

  /**
   * Generates the SVG template for the Enter Screen 9-bot cluster
   */
  function generateEnterClusterSVG() {
    return `
      <svg class="bot-cluster-svg" viewBox="0 0 700 320" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
        <defs>
          <filter id="enter-soft-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="5" stdDeviation="6" flood-opacity="0.22"/>
          </filter>
          <radialGradient id="enter-black-shine" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stop-color="#333338" />
            <stop offset="60%" stop-color="#111113" />
            <stop offset="100%" stop-color="#020202" />
          </radialGradient>
          <radialGradient id="enter-brown-shine" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stop-color="#aa7e58" />
            <stop offset="70%" stop-color="#8e6844" />
            <stop offset="100%" stop-color="#694a2e" />
          </radialGradient>
        </defs>

        <!-- ORANGE BOT -->
        <g class="bot-item bot-orange" id="enter-bot-orange" data-bot-id="bot-orange">
          <circle cx="90" cy="245" r="52" fill="#e6712d" filter="url(#enter-soft-shadow)"/>
          <g class="bot-eyes" id="enter-eyes-orange">
            <rect x="67" y="222" width="10" height="21" rx="5" fill="#ffffff" transform="rotate(24 72 232)"/>
            <rect x="88" y="222" width="10" height="21" rx="5" fill="#ffffff" transform="rotate(24 93 232)"/>
          </g>
        </g>

        <!-- AMBER CLOUD BOT -->
        <g class="bot-item bot-amber" id="enter-bot-amber" data-bot-id="bot-amber">
          <path d="M 170,270 C 150,245 178,210 208,215 C 218,185 260,185 276,208 C 298,198 326,220 320,252 C 330,275 314,298 290,298 L 195,298 C 170,298 158,285 170,270 Z"
                fill="#ea9b38" filter="url(#enter-soft-shadow)"/>
          <g class="bot-eyes" id="enter-eyes-amber">
            <rect x="232" y="235" width="10" height="22" rx="5" fill="#ffffff"/>
            <rect x="254" y="235" width="10" height="22" rx="5" fill="#ffffff"/>
          </g>
        </g>

        <!-- PINK CONE BOT -->
        <g class="bot-item bot-pink" id="enter-bot-pink" data-bot-id="bot-pink">
          <path d="M 390,165 C 398,165 405,172 410,184 L 446,260 C 452,274 444,295 426,295 L 354,295 C 336,295 328,274 334,260 L 370,184 C 375,172 382,165 390,165 Z"
                fill="#e44c99" filter="url(#enter-soft-shadow)"/>
          <g class="bot-eyes" id="enter-eyes-pink">
            <rect x="378" y="222" width="10" height="22" rx="5" fill="#ffffff"/>
            <rect x="400" y="222" width="10" height="22" rx="5" fill="#ffffff"/>
          </g>
        </g>

        <!-- GREY DROPLET BOT -->
        <g class="bot-item bot-grey" id="enter-bot-grey" data-bot-id="bot-grey">
          <path d="M 498,225 C 498,225 522,258 522,274 C 522,288 511,298 498,298 C 485,298 474,288 474,274 C 474,258 498,225 498,225 Z"
                fill="#777777" filter="url(#enter-soft-shadow)"/>
          <g class="bot-eyes" id="enter-eyes-grey">
            <circle cx="490" cy="272" r="5.5" fill="#ffffff"/>
            <circle cx="504" cy="268" r="4" fill="#ffffff"/>
          </g>
        </g>

        <!-- BROWN SPHERE BOT -->
        <g class="bot-item bot-brown" id="enter-bot-brown" data-bot-id="bot-brown">
          <circle cx="605" cy="240" r="54" fill="url(#enter-brown-shine)" filter="url(#enter-soft-shadow)"/>
          <path d="M 618,198 A 46,46 0 0,1 648,235" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0.32"/>
          <g class="bot-eyes" id="enter-eyes-brown">
            <rect x="588" y="218" width="10" height="23" rx="5" fill="#ffffff" transform="rotate(-24 593 229)"/>
            <rect x="610" y="218" width="10" height="23" rx="5" fill="#ffffff" transform="rotate(-24 615 229)"/>
          </g>
        </g>

        <!-- BLACK SPHERE BOT -->
        <g class="bot-item bot-black" id="enter-bot-black" data-bot-id="bot-black">
          <circle cx="165" cy="140" r="55" fill="url(#enter-black-shine)" filter="url(#enter-soft-shadow)"/>
          <path d="M 176,96 A 46,46 0 0,1 208,135" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0.45"/>
          <g class="bot-eyes" id="enter-eyes-black">
            <rect x="146" y="118" width="10" height="22" rx="5" fill="#ffffff" transform="rotate(24 151 129)"/>
            <rect x="168" y="118" width="10" height="22" rx="5" fill="#ffffff" transform="rotate(24 173 129)"/>
          </g>
        </g>

        <!-- TEAL SQUIRCLE BOT -->
        <g class="bot-item bot-teal" id="enter-bot-teal" data-bot-id="bot-teal">
          <rect x="255" y="95" width="96" height="98" rx="30" fill="#60b8a7" filter="url(#enter-soft-shadow)"/>
          <g class="bot-eyes" id="enter-eyes-teal">
            <rect x="286" y="136" width="10" height="23" rx="5" fill="#ffffff"/>
            <rect x="309" y="136" width="10" height="23" rx="5" fill="#ffffff"/>
          </g>
        </g>

        <!-- PURPLE TILTED CUBE BOT -->
        <g class="bot-item bot-purple" id="enter-bot-purple" data-bot-id="bot-purple">
          <g transform="rotate(22 410 75)">
            <rect x="365" y="30" width="90" height="90" rx="26" fill="#8c65f5" filter="url(#enter-soft-shadow)"/>
            <g class="bot-eyes" id="enter-eyes-purple">
              <rect x="394" y="66" width="10" height="22" rx="5" fill="#ffffff"/>
              <rect x="416" y="66" width="10" height="22" rx="5" fill="#ffffff"/>
            </g>
          </g>
        </g>

        <!-- BLUE CYLINDER BOT -->
        <g class="bot-item bot-blue" id="enter-bot-blue" data-bot-id="bot-blue">
          <g transform="rotate(-12 505 168)">
            <rect x="460" y="115" width="90" height="106" rx="34" fill="#4d86f6" filter="url(#enter-soft-shadow)"/>
            <g class="bot-eyes" id="enter-eyes-blue">
              <circle cx="488" cy="162" r="10" fill="#ffffff"/>
              <circle cx="516" cy="162" r="10" fill="#ffffff"/>
            </g>
          </g>
        </g>
      </svg>
    `;
  }

  /**
   * Manager for Roaming Dots on Bottom Navigation Bar
   */
  class NavDotsManager {
    constructor(containerEl) {
      this.container = containerEl;
      this.dots = [];
      this.mouseX = window.innerWidth / 2;
      this.mouseY = window.innerHeight / 2;
      this.init();
    }

    init() {
      // Clear container and create runway
      this.container.innerHTML = '';
      this.container.className = 'bottom-nav-dots-runway';

      const totalDots = DOT_GEOMETRIES.length;
      DOT_GEOMETRIES.forEach((def, idx) => {
        const dotEl = document.createElement('div');
        dotEl.className = 'nav-roaming-dot';
        dotEl.id = `nav-${def.id}`;

        // Initial spaced percentage across runway (between 4% and 94%)
        const basePct = 4 + (idx / (totalDots - 1)) * 90;
        dotEl.style.left = `${basePct.toFixed(1)}%`;
        dotEl.setAttribute('data-base-pct', basePct);

        // Inject SVG
        dotEl.innerHTML = def.svg;

        // Thought/Thinking bubble
        const bubble = document.createElement('div');
        bubble.className = 'thinking-bubble';
        bubble.textContent = '...?';
        dotEl.appendChild(bubble);

        this.container.appendChild(dotEl);

        const eyeEl = dotEl.querySelector('.dot-eyes');
        this.dots.push({
          id: def.id,
          name: def.name,
          el: dotEl,
          eyeEl: eyeEl,
          bubble: bubble,
          basePct: basePct,
          currentPct: basePct
        });

        // Click interaction: thinking question mark + jump
        dotEl.addEventListener('click', (e) => {
          e.stopPropagation();
          this.triggerThinkingAction(this.dots[idx]);
        });

        // Hover interaction
        dotEl.addEventListener('mouseenter', () => {
          this.triggerThinkingAction(this.dots[idx], true);
        });
      });

      this.bindMouseTracking();
      this.startRandomActions();
      this.startRandomRoaming();
    }

    bindMouseTracking() {
      let ticking = false;

      const update = () => {
        this.dots.forEach(dot => {
          if (!dot.eyeEl) return;
          const rect = dot.eyeEl.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;

          const dx = this.mouseX - cx;
          const dy = this.mouseY - cy;
          const dist = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx);

          const maxShift = 4.2;
          const shift = Math.min(dist / 30, maxShift);

          const eyeX = Math.cos(angle) * shift;
          const eyeY = Math.sin(angle) * shift;

          if (!dot.eyeEl.classList.contains('blinking')) {
            dot.eyeEl.style.transform = `translate(${eyeX.toFixed(2)}px, ${eyeY.toFixed(2)}px)`;
          }
        });
        ticking = false;
      };

      window.addEventListener('mousemove', (e) => {
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      }, { passive: true });
    }

    // Trigger thinking question mark ("...?", "?", "💭")
    triggerThinkingAction(dot, isHover = false) {
      // Pick random thinking phrase
      const phrase = THINKING_PHRASES[Math.floor(Math.random() * THINKING_PHRASES.length)];
      dot.bubble.textContent = phrase;
      dot.bubble.classList.add('active');

      dot.el.classList.add('thinking-pose');
      if (!isHover) {
        dot.el.classList.add('hopping');
      }

      clearTimeout(dot.bubbleTimer);
      dot.bubbleTimer = setTimeout(() => {
        dot.bubble.classList.remove('active');
        dot.el.classList.remove('thinking-pose');
        dot.el.classList.remove('hopping');
      }, 2400);
    }

    // Autonomous random movements along the navbar
    startRandomRoaming() {
      const roam = () => {
        if (this.dots.length === 0) return;

        // Pick 1 or 2 random dots to wander
        const count = Math.random() < 0.4 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const dot = this.dots[Math.floor(Math.random() * this.dots.length)];
          // Wander up to +/- 10% from base percentage, clamped between 4% and 94%
          const offset = (Math.random() * 20 - 10);
          let newPct = dot.basePct + offset;
          newPct = Math.max(4, Math.min(94, newPct));
          dot.currentPct = newPct;
          dot.el.style.left = `${newPct.toFixed(1)}%`;
        }

        // Next roam in 2.5s - 5s
        setTimeout(roam, 2500 + Math.random() * 2500);
      };

      setTimeout(roam, 2000);
    }

    // Autonomous random actions (thinking, hop, blink, wiggle, squish)
    startRandomActions() {
      const runAction = () => {
        if (this.dots.length === 0) return;

        const dot = this.dots[Math.floor(Math.random() * this.dots.length)];
        const actionType = Math.random();

        if (actionType < 0.35) {
          // Action 1: Thinking ("...?")
          this.triggerThinkingAction(dot);
        } else if (actionType < 0.60) {
          // Action 2: Blink
          if (dot.eyeEl) {
            dot.eyeEl.classList.add('blinking');
            setTimeout(() => dot.eyeEl.classList.remove('blinking'), 140);
          }
        } else if (actionType < 0.80) {
          // Action 3: Hop / Jump
          dot.el.classList.add('hopping');
          setTimeout(() => dot.el.classList.remove('hopping'), 550);
        } else {
          // Action 4: Wiggle / Squish
          dot.el.classList.add('wiggling');
          setTimeout(() => dot.el.classList.remove('wiggling'), 600);
        }

        // Next random action in 1.4s - 3.2s
        setTimeout(runAction, 1400 + Math.random() * 1800);
      };

      setTimeout(runAction, 1800);
    }
  }

  /**
   * Manager for Enter Screen Stacked Bot Cluster
   */
  class EnterBotsManager {
    constructor(containerEl) {
      this.container = containerEl;
      this.bots = [];
      this.mouseX = window.innerWidth / 2;
      this.mouseY = window.innerHeight / 2;
      this.speechBubble = null;
      this.init();
    }

    init() {
      this.container.innerHTML = generateEnterClusterSVG();

      this.speechBubble = document.createElement('div');
      this.speechBubble.className = 'bot-speech-bubble';
      this.speechBubble.textContent = "Hi! Welcome to Surya's Portfolio! 👋";
      this.container.appendChild(this.speechBubble);

      const botIds = [
        'bot-orange', 'bot-amber', 'bot-pink', 'bot-grey', 'bot-brown',
        'bot-black', 'bot-teal', 'bot-purple', 'bot-blue'
      ];

      botIds.forEach(id => {
        const item = this.container.querySelector(`#enter-${id}`);
        const eyeId = id.replace('bot-', 'eyes-');
        const eyes = this.container.querySelector(`#enter-${eyeId}`);
        if (item && eyes) {
          this.bots.push({ id, item, eyes });
        }
      });

      this.bindMouseTracking();
      this.bindInteractions();
    }

    bindMouseTracking() {
      let ticking = false;

      const update = () => {
        this.bots.forEach(bot => {
          const rect = bot.eyes.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;

          const dx = this.mouseX - cx;
          const dy = this.mouseY - cy;
          const dist = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx);

          const maxShift = bot.id === 'bot-grey' ? 4.5 : 7.5;
          const shift = Math.min(dist / 35, maxShift);

          const eyeX = Math.cos(angle) * shift;
          const eyeY = Math.sin(angle) * shift;

          if (!bot.eyes.classList.contains('blinking')) {
            bot.eyes.style.transform = `translate(${eyeX.toFixed(2)}px, ${eyeY.toFixed(2)}px)`;
          }
        });
        ticking = false;
      };

      window.addEventListener('mousemove', (e) => {
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      }, { passive: true });
    }

    bindInteractions() {
      this.bots.forEach(bot => {
        bot.item.addEventListener('click', (e) => {
          e.stopPropagation();
          bot.item.classList.add('bouncing');
          setTimeout(() => bot.item.classList.remove('bouncing'), 600);

          const thinkingQuotes = [
            "...?",
            "Thinking with neural logic! 🧠",
            "CGPA 9.18 at VIT Vellore! 🎓",
            "Ready to enter Surya's world? ✨",
            "Click ENTER above! 🚀"
          ];
          this.speechBubble.textContent = thinkingQuotes[Math.floor(Math.random() * thinkingQuotes.length)];
          this.speechBubble.classList.add('active');

          clearTimeout(this.bubbleTimer);
          this.bubbleTimer = setTimeout(() => this.speechBubble.classList.remove('active'), 2500);
        });
      });

      // Autonomous blinks & squishes on enter screen
      setInterval(() => {
        if (this.bots.length === 0) return;
        const b = this.bots[Math.floor(Math.random() * this.bots.length)];
        b.eyes.classList.add('blinking');
        setTimeout(() => b.eyes.classList.remove('blinking'), 140);
      }, 2500);
    }
  }

  function initAll() {
    // 1. Enter screen bot cluster
    const enterContainer = document.getElementById('enter-bots-slot');
    if (enterContainer) {
      new EnterBotsManager(enterContainer);
    }

    // 2. Nav bar roaming dots runway
    const navContainer = document.getElementById('nav-bots-slot');
    if (navContainer) {
      new NavDotsManager(navContainer);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
