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
        width: 116px;
        height: 66px;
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
        object-fit: contain;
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
          width: 88px;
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
    return `<img src="/images/svg/mission-map-advent-santa.svg" alt="Tuần lộc Tiệm Nhỏ" class="tn-reindeer-svg" draggable="false" onerror="this.src='images/svg/mission-map-advent-santa.svg'">`;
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
