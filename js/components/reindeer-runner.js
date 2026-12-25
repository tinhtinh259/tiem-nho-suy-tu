/* ==========================================================================
   REINDEER RUNNER COMPONENT — TIỆM NHỎ SUY TƯ
   Plug-and-play: chỉ cần nhúng <script src="js/components/reindeer-runner.js" defer></script>
   vào bất kỳ trang HTML nào để chú tuần lộc chạy ngang màn hình.
   ========================================================================== */
(function () {
  "use strict";

  if (window.__tiemNhoReindeerLoaded) return;
  window.__tiemNhoReindeerLoaded = true;

  const MESSAGES = [
    "Chúc bạn một ngày thật bình yên 🦌✨",
    "Tiệm Nhỏ luôn ở đây lắng nghe bạn 🌿",
    "Giáng Sinh an lành & ấm áp nhé ❄️",
    "Cứ chậm lại một chút cũng không sao đâu 🕯️"
  ];

  function injectStyles() {
    if (document.getElementById("tiemnho-reindeer-styles")) return;
    const style = document.createElement("style");
    style.id = "tiemnho-reindeer-styles";
    style.textContent = `
      .tn-reindeer-stage {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 6px;
        height: 82px;
        pointer-events: none;
        z-index: 9980;
        overflow: hidden;
      }

      .tn-reindeer-runner {
        position: absolute;
        bottom: 4px;
        left: 0;
        width: 78px;
        height: 64px;
        pointer-events: auto;
        cursor: pointer;
        will-change: transform;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }

      .tn-reindeer-body-wrap {
        width: 100%;
        height: 100%;
        transform-origin: center bottom;
        animation: tnReindeerGallop 0.42s ease-in-out infinite alternate;
      }

      .tn-reindeer-runner.is-jumping .tn-reindeer-body-wrap {
        animation: tnReindeerLeap 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      @keyframes tnReindeerGallop {
        0% { transform: translateY(0px) rotate(-2deg); }
        100% { transform: translateY(-5px) rotate(2deg); }
      }

      @keyframes tnReindeerLeap {
        0% { transform: translateY(0px) scale(1); }
        45% { transform: translateY(-28px) scale(1.08) rotate(-6deg); }
        100% { transform: translateY(0px) scale(1); }
      }

      .tn-reindeer-svg {
        width: 100%;
        height: 100%;
        overflow: visible;
        filter: drop-shadow(0 4px 8px rgba(40, 22, 10, 0.22));
      }

      .tn-leg-front {
        transform-origin: 48px 40px;
        animation: tnLegFront 0.42s ease-in-out infinite alternate;
      }

      .tn-leg-back {
        transform-origin: 24px 40px;
        animation: tnLegBack 0.42s ease-in-out infinite alternate;
      }

      @keyframes tnLegFront {
        0% { transform: rotate(-22deg); }
        100% { transform: rotate(24deg); }
      }

      @keyframes tnLegBack {
        0% { transform: rotate(24deg); }
        100% { transform: rotate(-22deg); }
      }

      .tn-reindeer-trail {
        position: absolute;
        bottom: 10px;
        font-size: 11px;
        color: #f6e7cb;
        text-shadow: 0 0 6px rgba(216, 190, 134, 0.85);
        pointer-events: none;
        animation: tnTrailFade 0.9s ease-out forwards;
      }

      @keyframes tnTrailFade {
        0% { opacity: 0.9; transform: translateY(0) scale(0.8); }
        100% { opacity: 0; transform: translateY(-18px) scale(1.25); }
      }

      .tn-reindeer-bubble {
        position: absolute;
        bottom: 68px;
        left: 50%;
        transform: translateX(-50%) translateY(6px);
        background: rgba(255, 250, 240, 0.96);
        color: #3b2414;
        border: 1px solid rgba(196, 154, 108, 0.55);
        border-radius: 999px;
        padding: 5px 12px;
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 11.5px;
        font-weight: 600;
        white-space: nowrap;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.14);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.25s ease, transform 0.25s ease;
      }

      .tn-reindeer-bubble.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }

      @media (max-width: 640px) {
        .tn-reindeer-stage {
          height: 66px;
          bottom: 4px;
        }
        .tn-reindeer-runner {
          width: 62px;
          height: 50px;
        }
        .tn-reindeer-bubble {
          bottom: 54px;
          font-size: 10.5px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .tn-reindeer-stage { display: none; }
      }
    `;
    document.head.appendChild(style);
  }

  function createReindeerSVG() {
    return `
      <svg class="tn-reindeer-svg" viewBox="0 0 80 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Back legs -->
        <g class="tn-leg-back">
          <path d="M23 39 L16 55" stroke="#6e421f" stroke-width="4" stroke-linecap="round"/>
          <path d="M27 39 L23 56" stroke="#8b5a2b" stroke-width="4" stroke-linecap="round"/>
        </g>
        <!-- Tail -->
        <ellipse cx="15" cy="31" rx="4" ry="3" fill="#f7ebd9"/>
        <!-- Body -->
        <ellipse cx="34" cy="34" rx="18" ry="10.5" fill="#8b5a2b"/>
        <ellipse cx="35" cy="36" rx="13" ry="6.5" fill="#a8723e" opacity="0.55"/>
        <!-- Cozy red scarf -->
        <path d="M44 26 Q50 32 54 27" stroke="#b52b2b" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M45 29 L38 35" stroke="#b52b2b" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="51" cy="31" r="2.3" fill="#f3c86a"/>
        <!-- Front legs -->
        <g class="tn-leg-front">
          <path d="M46 39 L53 55" stroke="#6e421f" stroke-width="4" stroke-linecap="round"/>
          <path d="M49 38 L58 53" stroke="#8b5a2b" stroke-width="4" stroke-linecap="round"/>
        </g>
        <!-- Neck & Head -->
        <path d="M45 30 L52 17 L59 19 L53 33 Z" fill="#8b5a2b"/>
        <ellipse cx="57" cy="18" rx="9" ry="7" fill="#9c6734"/>
        <!-- Ear -->
        <ellipse cx="50" cy="13" rx="3.8" ry="2.2" transform="rotate(-25 50 13)" fill="#75471f"/>
        <!-- Antlers -->
        <path d="M53 12 C51 6, 47 4, 44 2 M50 7 L46 8 M53 12 C56 5, 60 3, 63 1 M57 6 L61 7" stroke="#d8be86" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Eye -->
        <circle cx="58" cy="16.5" r="1.4" fill="#231409"/>
        <circle cx="58.4" cy="16" r="0.45" fill="#ffffff"/>
        <!-- Glowing Red Nose -->
        <circle cx="66" cy="19" r="3.2" fill="#e63946"/>
        <circle cx="66" cy="19" r="5.5" fill="#e63946" opacity="0.25"/>
      </svg>
    `;
  }

  function initReindeerRunner() {
    if (document.querySelector(".tn-reindeer-stage")) return;
    injectStyles();

    const stage = document.createElement("div");
    stage.className = "tn-reindeer-stage";

    const runner = document.createElement("div");
    runner.className = "tn-reindeer-runner";
    runner.setAttribute("role", "button");
    runner.setAttribute("tabindex", "0");
    runner.setAttribute("aria-label", "Chú tuần lộc Tiệm Nhỏ");

    const bodyWrap = document.createElement("div");
    bodyWrap.className = "tn-reindeer-body-wrap";
    bodyWrap.innerHTML = createReindeerSVG();

    const bubble = document.createElement("div");
    bubble.className = "tn-reindeer-bubble";

    runner.appendChild(bodyWrap);
    runner.appendChild(bubble);
    stage.appendChild(runner);
    document.body.appendChild(stage);

    let x = -90;
    let dir = 1; // 1 = phải, -1 = trái
    let lastTime = performance.now();
    let trailTimer = 0;
    let bubbleTimer = null;
    let msgIdx = 0;

    function spawnTrail(posX) {
      const spark = document.createElement("span");
      spark.className = "tn-reindeer-trail";
      spark.textContent = Math.random() > 0.45 ? "❄" : "✦";
      spark.style.left = Math.max(8, posX + (dir === 1 ? 8 : 58)) + "px";
      stage.appendChild(spark);
      setTimeout(() => spark.remove(), 920);
    }

    function celebrate() {
      runner.classList.remove("is-jumping");
      void runner.offsetWidth;
      runner.classList.add("is-jumping");
      setTimeout(() => runner.classList.remove("is-jumping"), 560);

      bubble.textContent = MESSAGES[msgIdx % MESSAGES.length];
      msgIdx++;
      bubble.classList.add("show");
      if (bubbleTimer) clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => bubble.classList.remove("show"), 2600);
    }

    runner.addEventListener("click", celebrate);
    runner.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        celebrate();
      }
    });

    function tick(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const speed = window.innerWidth <= 640 ? 78 : 105; // px/s
      x += dir * speed * dt;

      const maxX = window.innerWidth + 20;
      if (dir === 1 && x > maxX) {
        dir = -1;
      } else if (dir === -1 && x < -95) {
        dir = 1;
      }

      runner.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scaleX(${dir})`;
      bubble.style.transform = `translateX(-50%) scaleX(${dir})`;

      trailTimer += dt;
      if (trailTimer >= 0.24) {
        trailTimer = 0;
        if (x > 0 && x < window.innerWidth - 40) {
          spawnTrail(x);
        }
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReindeerRunner);
  } else {
    initReindeerRunner();
  }
})();
