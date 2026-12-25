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
        height: 182px;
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

      .tn-santa-arc {
        position: fixed;
        top: 0;
        left: 0;
        width: 112px;
        height: 64px;
        pointer-events: none;
        z-index: 9979;
        will-change: transform;
        opacity: 0.95;
      }

      .tn-santa-arc.in-landing {
        position: absolute;
        z-index: 30;
      }

      .tn-santa-spark {
        position: absolute;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        pointer-events: none;
        z-index: 29;
        background: radial-gradient(circle, #fff6b3 0%, #ff9800 55%, #ff3d00 100%);
        box-shadow: 0 0 8px rgba(255, 145, 0, 0.9), 0 0 14px rgba(255, 61, 0, 0.6);
        animation: tnSparkFade 0.55s ease-out forwards;
      }

      @keyframes tnSparkFade {
        0% { opacity: 1; transform: translate(0, 0) scale(1); }
        100% { opacity: 0; transform: translate(var(--sx, -18px), var(--sy, 8px)) scale(0.15); }
      }

      .tn-santa-arc img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        filter: drop-shadow(0 6px 12px rgba(40, 22, 10, 0.22));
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
        .tn-santa-arc {
          width: 80px;
          height: 46px;
        }
        .tn-reindeer-bubble {
          bottom: 54px;
          font-size: 10.5px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .tn-reindeer-stage, .tn-santa-arc { display: none; }
      }
    `;
    document.head.appendChild(style);
  }

  function createReindeerSVG() {
    return `
      <svg class="tn-reindeer-svg" viewBox="0 0 80 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g class="tn-leg-back">
          <path d="M23 39 L16 55" stroke="#6e421f" stroke-width="4" stroke-linecap="round"/>
          <path d="M27 39 L23 56" stroke="#8b5a2b" stroke-width="4" stroke-linecap="round"/>
        </g>
        <ellipse cx="15" cy="31" rx="4" ry="3" fill="#f7ebd9"/>
        <ellipse cx="34" cy="34" rx="18" ry="10.5" fill="#8b5a2b"/>
        <ellipse cx="35" cy="36" rx="13" ry="6.5" fill="#a8723e" opacity="0.55"/>
        <path d="M44 26 Q50 32 54 27" stroke="#b52b2b" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M45 29 L38 35" stroke="#b52b2b" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="51" cy="31" r="2.3" fill="#f3c86a"/>
        <g class="tn-leg-front">
          <path d="M46 39 L53 55" stroke="#6e421f" stroke-width="4" stroke-linecap="round"/>
          <path d="M49 38 L58 53" stroke="#8b5a2b" stroke-width="4" stroke-linecap="round"/>
        </g>
        <path d="M45 30 L52 17 L59 19 L53 33 Z" fill="#8b5a2b"/>
        <ellipse cx="57" cy="18" rx="9" ry="7" fill="#9c6734"/>
        <ellipse cx="50" cy="13" rx="3.8" ry="2.2" transform="rotate(-25 50 13)" fill="#75471f"/>
        <path d="M53 12 C51 6, 47 4, 44 2 M50 7 L46 8 M53 12 C56 5, 60 3, 63 1 M57 6 L61 7" stroke="#d8be86" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="58" cy="16.5" r="1.4" fill="#231409"/>
        <circle cx="58.4" cy="16" r="0.45" fill="#ffffff"/>
        <circle cx="66" cy="19" r="3.2" fill="#e63946"/>
        <circle cx="66" cy="19" r="5.5" fill="#e63946" opacity="0.25"/>
      </svg>
    `;
  }

  function createSantaSleighSVG() {
    return `
      <svg viewBox="0 0 128 64" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;overflow:visible;filter:drop-shadow(0 5px 10px rgba(40,22,10,0.22));" aria-hidden="true">
        <!-- Runner blade -->
        <path d="M12 52 Q36 56 56 48 Q62 45 64 41" stroke="#d8be86" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M22 44 L22 52 M42 44 L42 51" stroke="#d8be86" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Cozy Sleigh Body -->
        <path d="M12 31 C14 45, 28 47, 50 45 L56 35 C44 35, 36 39, 26 32 Z" fill="#8c2323" stroke="#d8be86" stroke-width="1.6"/>
        <!-- Gift box in sleigh -->
        <rect x="20" y="25" width="11" height="10" rx="2" fill="#e9c46a"/>
        <path d="M25.5 25 V35 M20 30 H31" stroke="#b52b2b" stroke-width="1.8"/>
        <!-- Cozy Santa / Traveler -->
        <circle cx="38" cy="24" r="5.5" fill="#fde2c4"/>
        <path d="M32 21 C34 14, 42 14, 44 21 Z" fill="#b52b2b"/>
        <circle cx="44" cy="18" r="2.2" fill="#fffaf0"/>
        <path d="M32 29 Q38 37 45 31" fill="#b52b2b"/>
        <!-- Reins -->
        <path d="M46 31 Q66 34 86 27" stroke="#d8be86" stroke-width="1.3" stroke-dasharray="2 2"/>
        <!-- Lead Reindeer -->
        <g transform="translate(76, 14)">
          <path d="M8 22 L3 35 M12 22 L10 36 M24 22 L29 34 M27 21 L34 33" stroke="#75471f" stroke-width="2.8" stroke-linecap="round"/>
          <ellipse cx="17" cy="19" rx="11" ry="6.5" fill="#8b5a2b"/>
          <path d="M24 16 L29 8 L34 10 L29 19 Z" fill="#8b5a2b"/>
          <ellipse cx="33" cy="9" rx="6" ry="4.5" fill="#9c6734"/>
          <path d="M30 5 C29 1, 26 0, 24 -1 M31 5 C33 1, 36 0, 38 -1" stroke="#d8be86" stroke-width="1.6" stroke-linecap="round"/>
          <circle cx="39" cy="10" r="2.2" fill="#e63946"/>
        </g>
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

    // Santa bay vòng tròn quanh .vinyl-orbit-stage, .kv-stage-wrap hoặc .landing_right (hoặc bay vòng cung nếu trang không có)
    const landingRight = document.querySelector(".vinyl-orbit-stage") || document.querySelector(".kv-stage-wrap") || document.querySelector(".landing_section .landing_right") || document.querySelector(".landing_right");
    const santaEl = document.createElement("div");
    santaEl.className = "tn-santa-arc" + (landingRight ? " in-landing" : "");
    santaEl.innerHTML = createSantaSleighSVG();
    if (landingRight) {
      if (getComputedStyle(landingRight).position === "static") {
        landingRight.style.position = "relative";
      }
      landingRight.appendChild(santaEl);
    } else {
      document.body.appendChild(santaEl);
    }

    let x = -90;
    let dir = 1; // 1 = phải, -1 = trái
    let santaProgress = 0;
    let santaAngle = 0;
    let sparkTimer = 0;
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

      // Cập nhật Santa bay vòng tròn ôm sát quanh .landing_right + đuôi sao lửa giống Fahlo
      if (landingRight) {
        santaAngle += dt * 0.72;
        const rw = landingRight.clientWidth || 320;
        const rh = landingRight.clientHeight || 320;
        const sw = santaEl.offsetWidth || 112;
        const sh = santaEl.offsetHeight || 64;
        const rx = Math.max(115, rw * 0.50);
        const ry = Math.max(115, rh * 0.50);
        const cx = rw * 0.5 - sw * 0.5;
        const cy = rh * 0.5 - sh * 0.5;
        const sx = cx + Math.cos(santaAngle) * rx;
        const sy = cy + Math.sin(santaAngle) * ry;
        const tangentDeg = (santaAngle * 180) / Math.PI + 90;
        santaEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotate(${tangentDeg.toFixed(1)}deg)`;

        sparkTimer += dt;
        if (sparkTimer >= 0.028) {
          sparkTimer = 0;
          const rad = (tangentDeg * Math.PI) / 180;
          const backX = -Math.cos(rad);
          const backY = -Math.sin(rad);
          for (let i = 0; i < 2; i++) {
            const spark = document.createElement("span");
            spark.className = "tn-santa-spark";
            const size = 3 + Math.random() * 4;
            spark.style.width = size + "px";
            spark.style.height = size + "px";
            const tailX = sx + sw * 0.5 + backX * 42 + (Math.random() * 8 - 4);
            const tailY = sy + sh * 0.5 + backY * 42 + (Math.random() * 8 - 4);
            spark.style.left = tailX.toFixed(1) + "px";
            spark.style.top = tailY.toFixed(1) + "px";
            spark.style.setProperty("--sx", `${(backX * (16 + Math.random() * 18) + (Math.random() * 10 - 5)).toFixed(0)}px`);
            spark.style.setProperty("--sy", `${(backY * (16 + Math.random() * 18) + (Math.random() * 10 - 5)).toFixed(0)}px`);
            landingRight.appendChild(spark);
            setTimeout(() => spark.remove(), 560);
          }
        }
      } else {
        santaProgress = (santaProgress + dt * 0.085) % 1;
        const vw = window.innerWidth;
        const sx = -130 + santaProgress * (vw + 260);
        const baseTop = vw <= 640 ? 96 : 118;
        const arcHeight = vw <= 640 ? 48 : 78;
        const norm = santaProgress * 2 - 1;
        const sy = baseTop - arcHeight * (1 - norm * norm);
        const tilt = norm * 14;
        santaEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;
      }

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
