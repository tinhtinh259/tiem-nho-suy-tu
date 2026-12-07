/* ==========================================================================
   CSS LOVE LETTERS INTERACTIVE LOGIC (CLEAN & RELIABLE WITHOUT SCROLL FLYBACK)
   WITH FULLSCREEN FREE DRAGGING & REPLAY ALL LETTERS ON COMPLETE CLOSE
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const letters = document.querySelectorAll(".letter");
  const lettersContainer = document.querySelector(".letters");
  const openEnvBtn = document.querySelector("#openEnvelope");
  const resetEnvBtn = document.querySelector("#resetEnvelopeBtn");
  const shuffleEnvBtn = document.querySelector("#shuffleLettersBtn");
  const restoreBarBtn = document.querySelector("#restoreAllLettersBarBtn");
  const replayLettersCard = document.querySelector("#replayLettersCard");
  const replayAllLettersBtn = document.querySelector("#replayAllLettersBtn");
  const envelope = document.querySelector(".envelope");
  let zIndexCounter = 100;

  if (!lettersContainer || !openEnvBtn || !envelope) return;

  // Pool of Poetic Vietnamese Aliases & Pen Names
  const vietnameseAliases = [
    'Một Người Trú Mưa 🌧️',
    'Góc Hiên Chiều Nắng ☀️',
    'Chú Mèo Nhỏ Tuổi Mèo 🐾',
    'TìnhTình 🍃',
    'Kẻ Đi Tìm Khoảng Lặng 🌌',
    'Một Ẩn Danh Dịu Dàng ✨',
    'Bình Phàm Ký 📜',
    'Người Bạn Đêm Muộn 🌙',
    'Tách Trà Chiều Thu ☕',
    'Một Nhành Hoa Dại 🌸',
    'Lá Thư Gửi Tương Lai ✉️',
    'Người Đồng Hành Lặng Lẽ 🕊️',
    'Tiếng Gió Đầu Mùa 🌾',
    'Góc Nhỏ Cara 🏡',
    'Kẻ Viết Thư Tay ✍️',
    'Mùa Hạ Năm Ấy 🌻',
    'Một Trái Tim Ấm Áp 💖',
    'Bụi Sao Ban Đêm ⭐',
    'Khách Qua Đường Tình Cờ 👣',
    'Giấu Tên 🌿',
    'Mầm Cây Nhỏ 🌱',
    'Vạt Nắng Hoàng Hôn 🌇',
    'Người Giữ Kỷ Niệm 🗝️',
    'Đom Đóm Đêm Đêm 🕯️'
  ];

  const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  };

  // 1. Initial Shuffling & Center Positioning
  function initLetters() {
    if (replayLettersCard) replayLettersCard.style.display = "none";
    if (restoreBarBtn) restoreBarBtn.style.display = "none";

    const shuffledThings = Array.from(letters);
    shuffleArray(shuffledThings);

    const shuffledAliases = [...vietnameseAliases];
    shuffleArray(shuffledAliases);

    const containerWidth = document.querySelector(".cssletter") ? document.querySelector(".cssletter").offsetWidth : window.innerWidth;

    shuffledThings.forEach((letter, idx) => {
      // Bring back to letters container from body if it was moved
      lettersContainer.appendChild(letter);

      letter.style.position = "absolute";
      letter.style.top = "2rem";
      letter.style.display = "";
      letter.style.opacity = "1";
      letter.style.transform = "";
      letter.style.transition = "";
      letter.scrollTop = 0;

      const center = Math.max(10, containerWidth / 2 - letter.offsetWidth / 2);
      letter.style.left = `${center}px`;

      const citeElem = letter.querySelector("cite");
      if (citeElem && !letter.dataset.fixedAuthor && shuffledAliases[idx]) {
        citeElem.textContent = shuffledAliases[idx];
      }
    });
  }

  initLetters();

  // Check if all letters are closed -> Show Replay Card
  function checkAllLettersClosed() {
    const allLetters = document.querySelectorAll(".letter");
    const visibleLetters = Array.from(allLetters).filter(l => l.style.display !== "none");
    if (visibleLetters.length === 0) {
      if (replayLettersCard) {
        replayLettersCard.style.display = "flex";
      }
      if (restoreBarBtn) {
        restoreBarBtn.style.display = "inline-flex";
      }
    } else {
      if (replayLettersCard) {
        replayLettersCard.style.display = "none";
      }
      if (restoreBarBtn) {
        restoreBarBtn.style.display = "none";
      }
    }
  }

  // Restore All Letters function
  function restoreAllLetters() {
    if (replayLettersCard) replayLettersCard.style.display = "none";
    if (restoreBarBtn) restoreBarBtn.style.display = "none";
    envelope.classList.add("active");
    initLetters();
  }

  // 2. Fullscreen Free Dragging logic (Mouse + Touch)
  letters.forEach((letter) => {
    let offsetX, offsetY;

    const startDrag = (e) => {
      if (!envelope.classList.contains("active")) return;
      if (e.target.tagName === "BUTTON" || e.target.classList.contains("closeLetter") || e.target.closest(".closeLetter")) return;

      const isTouch = e.type === "touchstart";
      const clientX = isTouch ? e.touches[0].clientX : e.clientX;
      const clientY = isTouch ? e.touches[0].clientY : e.clientY;
      const rect = letter.getBoundingClientRect();

      // IMPORTANT: Append to document.body so letter can move anywhere across full screen without containing block limits
      if (letter.parentElement !== document.body) {
        document.body.appendChild(letter);
      }

      letter.style.position = "fixed";
      letter.style.left = `${rect.left}px`;
      letter.style.top = `${rect.top}px`;
      letter.style.zIndex = 10000 + (++zIndexCounter);
      letter.style.margin = "0";
      letter.style.transform = "none";
      letter.classList.add("dragging");

      offsetX = clientX - rect.left;
      offsetY = clientY - rect.top;

      const moveAt = (posX, posY) => {
        let newX = posX - offsetX;
        let newY = posY - offsetY;
        letter.style.left = `${newX}px`;
        letter.style.top = `${newY}px`;
      };

      const onMove = (moveEvent) => {
        const mX = moveEvent.type.startsWith("touch") ? moveEvent.touches[0].clientX : moveEvent.clientX;
        const mY = moveEvent.type.startsWith("touch") ? moveEvent.touches[0].clientY : moveEvent.clientY;
        moveAt(mX, mY);
      };

      const onEnd = () => {
        letter.classList.remove("dragging");
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onEnd);
        document.removeEventListener("touchmove", onMove);
        document.removeEventListener("touchend", onEnd);
      };

      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onEnd);
      document.addEventListener("touchmove", onMove, { passive: true });
      document.addEventListener("touchend", onEnd);
    };

    letter.addEventListener("mousedown", startDrag);
    letter.addEventListener("touchstart", startDrag, { passive: true });
  });

  
  // Popup Guide logic
  const envelopeGuide = document.querySelector("#envelopePopGuide");
  if (envelopeGuide) {
    const closeGuideBtn = envelopeGuide.querySelector(".closeGuide");
    if (closeGuideBtn) {
      closeGuideBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        envelopeGuide.classList.add("hide");
      });
    }

    openEnvBtn.addEventListener("click", () => {
      envelopeGuide.classList.add("hide");
    });
  }

  // 3. Open Envelope
  openEnvBtn.addEventListener("click", () => {
    envelope.classList.add("active");
    if (replayLettersCard) replayLettersCard.style.display = "none";
  });

  // 4. Reset / Close Envelope Feature (Đóng Nắp Phong Thư Lại)
  if (resetEnvBtn) {
    resetEnvBtn.addEventListener("click", () => {
      envelope.classList.remove("active");
      initLetters();
    });
  }

  // 5. Shuffle Letters Feature (Tráo Lại Các Lá Thư)
  if (shuffleEnvBtn) {
    shuffleEnvBtn.addEventListener("click", () => {
      envelope.classList.add("active");
      initLetters();
    });
  }

  // 6. Close Individual Letters with Replay All Trigger
  const closeButtons = document.querySelectorAll(".closeLetter");
  closeButtons.forEach((button) => {
    button.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const letter = e.target.closest(".letter");
      if (letter) {
        letter.style.display = "none";
        checkAllLettersClosed();
      }
    });
  });

  // 7. Replay All Letters button triggers
  if (replayAllLettersBtn) {
    replayAllLettersBtn.addEventListener("click", () => {
      restoreAllLetters();
    });
  }

  if (restoreBarBtn) {
    restoreBarBtn.addEventListener("click", () => {
      restoreAllLetters();
    });
  }

  // ==========================================================================
  // SEND LETTER FORM LOGIC
  // ==========================================================================
  const sealOpts = document.querySelectorAll(".seal-pill-opt");
  let selectedSeal = "🌸 Hoa Đào";

  sealOpts.forEach(opt => {
    opt.addEventListener("click", function() {
      sealOpts.forEach(o => o.classList.remove("active"));
      this.classList.add("active");
      selectedSeal = this.getAttribute("data-seal");
    });
  });

  // Form Submit
  const sendForm = document.getElementById("sendLetterForm");
  const sendToast = document.getElementById("sendLetterToast");

  if (sendForm) {
    sendForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = sendForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.innerHTML : "";

      const sender = document.getElementById("senderName").value.trim() || "Một Người Ẩn Danh";
      const receiver = document.getElementById("receiverName").value.trim() || "Chủ Tiệm Nhỏ";
      const senderEmailEl = document.getElementById("senderEmail");
      const senderEmail = senderEmailEl ? senderEmailEl.value.trim() : "";
      const allowPublicEl = document.getElementById("allowPublicReply");
      const allowPublic = allowPublicEl ? allowPublicEl.checked : false;
      const message = document.getElementById("letterBodyText").value.trim();
      const topicSelect = document.getElementById("letterTopicSelect") || document.getElementById("letterTopic");
      const topicText = (topicSelect && topicSelect.selectedIndex >= 0 && topicSelect.options[topicSelect.selectedIndex].value)
        ? topicSelect.options[topicSelect.selectedIndex].text
        : "Thư tâm tình";
      const letterCode = "TN-" + String(Math.floor(100 + Math.random() * 900));

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = "Đang thả thư vào hòm... 🕊️";
      }

      try {
        if (typeof sendCaraflowEmail === "function") {
          await sendCaraflowEmail({
            formType: "Hòm Thư Tiệm Nhỏ",
            senderName: sender,
            senderEmail: senderEmail,
            subject: `[HÒM THƯ TIỆM NHỎ • ${letterCode}] Thư từ ${sender} gửi đến ${receiver}`,
            message: message,
            extraData: {
              "Mã Lá Thư": letterCode,
              "Mục Đích": "👉 HÒM THƯ TIỆM NHỎ — ĐỌC & HỒI ÂM",
              "Người Nhận": receiver,
              "Chủ Đề Bức Thư": topicText,
              "Cho Phép Đăng Ẩn Danh": allowPublic ? "✅ Có — Có thể đăng hồi âm lên Hòm Thư Tiệm Nhỏ" : "🔒 Riêng tư — Chỉ trả lời qua email",
              "Con Dấu Niêm Phong": selectedSeal
            }
          });
        }
      } catch (err) {
        console.warn("Lỗi gửi thư:", err);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnText;
        }
      }

      if (sendToast) {
        sendToast.innerHTML = allowPublic
          ? `🕊️ Tiệm đã nhận được lá thư của bạn! Mã thư của bạn là <strong>#${letterCode}</strong> — hãy lưu lại để tìm lời hồi âm trong <strong>Hòm Thư Tiệm Nhỏ</strong> bên dưới sau vài ngày nhé. ✨`
          : `🕊️ Bức thư riêng tư <strong>#${letterCode}</strong> của bạn đã được trao đi bình yên! Nếu bạn có để lại email, Tiệm sẽ hồi âm sớm nhất có thể. 💖`;
        sendToast.style.display = "block";
        sendForm.reset();
        setTimeout(() => {
          sendToast.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    });
  }

  // Preview Modal
  const previewBtn = document.getElementById("previewLetterBtn");
  const modal = document.getElementById("letterPreviewModal");
  const closeModalBtn = document.getElementById("closePreviewModal");
  const previewContent = document.getElementById("previewModalContent");
  const previewAuthor = document.getElementById("previewModalAuthor");

  if (previewBtn && modal) {
    previewBtn.addEventListener("click", () => {
      const sender = document.getElementById("senderName").value || "Một Người Xa Lạ";
      const receiver = document.getElementById("receiverName").value || "Bạn";
      const message = document.getElementById("letterBodyText").value || "Cảm ơn bạn đã luôn là vạt nắng ấm áp giữa những ngày bão giông. Chúc bạn luôn bình yên!";

      if (previewContent) {
        previewContent.innerHTML = `“Gửi ${receiver},<br><br>${message}”`;
      }
      if (previewAuthor) {
        previewAuthor.innerHTML = `Thương gửi từ ${sender} ${selectedSeal}`;
      }

      modal.classList.add("active");
    });
  }

  if (closeModalBtn && modal) {
    closeModalBtn.addEventListener("click", () => {
      modal.classList.remove("active");
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("active");
    });
  }

  // ==========================================================================
  // HÒM THƯ TIỆM NHỎ — NẠP & TÌM KIẾM THƯ HỒI ÂM TỪ PAGES CMS (data/letters/*.md)
  // ==========================================================================
  const mailboxGrid = document.getElementById("mailboxRepliesGrid");
  const mailboxSearch = document.getElementById("mailboxSearchInput");

  function escapeMailboxHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatMailboxReplyMd(raw) {
    return String(raw || "")
      .replace(/\r\n/g, "\n")
      .split(/\n{2,}/)
      .map(p => p.trim())
      .filter(Boolean)
      .map(p => {
        const safe = escapeMailboxHtml(p)
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/\*(.+?)\*/g, "<em>$1</em>")
          .replace(/\n/g, "<br>");
        return `<p>${safe}</p>`;
      })
      .join("");
  }

  function parseMailboxMarkdown(rawText, fallbackCode) {
    const text = String(rawText || "").replace(/\r\n/g, "\n").trim();
    const meta = {};
    let body = text;
    const fmMatch = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (fmMatch) {
      fmMatch[1].split("\n").forEach(line => {
        const idx = line.indexOf(":");
        if (idx === -1) return;
        const key = line.slice(0, idx).trim();
        let val = line.slice(idx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (key) meta[key] = val;
      });
      body = fmMatch[2].trim();
    }
    return {
      code: meta.code || fallbackCode || "TN-001",
      penName: meta.penName || "Người qua đường",
      date: meta.date || "",
      topic: meta.topic || "Tâm sự ẩn danh",
      seal: meta.seal || "🌿 Chiếc Lá",
      question: meta.question || "",
      reply: body
    };
  }

  function renderMailboxCards(items) {
    if (!mailboxGrid) return;
    if (!items || items.length === 0) {
      mailboxGrid.innerHTML = `<div class="mailbox-empty-state">Chưa tìm thấy lá thư nào khớp với từ khóa của bạn. Bạn thử tìm mã khác hoặc gửi một lá thư mới cho Tiệm nhé! 🌿</div>`;
      return;
    }

    mailboxGrid.innerHTML = items.map(item => `
      <article class="mailbox-reply-card">
        <div class="mailbox-card-top">
          <div class="mailbox-card-badges">
            <span class="mailbox-code-pill">#${escapeMailboxHtml(item.code)}</span>
            <span class="mailbox-seal-pill">${escapeMailboxHtml(item.seal)}</span>
          </div>
          ${item.date ? `<span class="mailbox-date">${escapeMailboxHtml(item.date)}</span>` : ""}
        </div>
        <div class="mailbox-meta-line">
          <span>Thư của <strong>${escapeMailboxHtml(item.penName)}</strong></span>
          <span>•</span>
          <span>${escapeMailboxHtml(item.topic)}</span>
        </div>
        <div class="mailbox-question-box">
          <div class="mailbox-box-label">✉️ Thư gửi vào khe cửa</div>
          <p>${escapeMailboxHtml(item.question)}</p>
        </div>
        <div class="mailbox-answer-box">
          <div class="mailbox-box-label">🕯️ Hồi âm từ Chủ Tiệm Nhỏ</div>
          <div class="mailbox-answer-body">${formatMailboxReplyMd(item.reply)}</div>
        </div>
      </article>
    `).join("");
  }

  async function loadTiemNhoMailbox() {
    if (!mailboxGrid) return;
    const fallbackItems = [
      {
        code: "TN-001",
        penName: "Người hay thức khuya",
        date: "07/12/2026",
        topic: "Một nỗi niềm giấu kín",
        seal: "🌙 Ánh Trăng",
        question: "Chủ tiệm ơi, có khi nào mình cố gắng rất nhiều, sống tử tế với mọi người xung quanh, nhưng tối về vẫn thấy lòng trống rỗng và sợ mình đang bị tụt lại phía sau không? Những lúc như vậy mình nên làm gì ạ?",
        reply: "Chào bạn, cảm ơn bạn đã ghé qua và thả lá thư đầu tiên vào Hòm Thư Tiệm Nhỏ.\n\nThật ra, cảm giác trống rỗng vào cuối ngày thường không đến từ việc bạn kém cỏi hay tụt lại phía sau đâu. Nó hay đến khi bạn đã dành quá nhiều năng lượng ban ngày để làm vừa lòng thế giới xung quanh, mà quên mất chưa hỏi thăm chính mình một câu tử tế.\n\nĐêm nay, bạn thử cho phép bản thân được **không phải cố gắng thêm gì nữa** trong 30 phút thôi. Pha một ly nước ấm, cất điện thoại ra xa một chút, và viết xuống một điều nhỏ bé nhất hôm nay bạn đã làm được.\n\nNhịp đi của mỗi người vốn không giống nhau. Chỉ cần bạn vẫn đang bước từng bước nhỏ theo cách của riêng mình, bạn không hề bị bỏ lại phía sau đâu."
      }
    ];

    if (window.location.protocol === "file:") {
      renderMailboxCards(fallbackItems);
      return;
    }

    let loaded = [];
    try {
      const res = await fetch("data/letters/index.json", { cache: "no-cache" });
      if (res.ok) {
        const files = await res.json();
        if (Array.isArray(files)) {
          for (const fileName of files) {
            if (!fileName || typeof fileName !== "string") continue;
            try {
              const mdRes = await fetch(`data/letters/${fileName}`, { cache: "no-cache" });
              if (!mdRes.ok) continue;
              const raw = await mdRes.text();
              loaded.push(parseMailboxMarkdown(raw, fileName.replace(/\.md$/i, "").toUpperCase()));
            } catch (e) { }
          }
        }
      }
    } catch (e) { }

    const allLetters = loaded.length > 0 ? loaded : fallbackItems;
    const PREVIEW_LIMIT = 3;
    renderMailboxCards(allLetters.slice(0, PREVIEW_LIMIT));

    if (mailboxSearch) {
      mailboxSearch.addEventListener("input", () => {
        const q = mailboxSearch.value.trim().toLowerCase().replace(/^#/, "");
        if (!q) {
          renderMailboxCards(allLetters.slice(0, PREVIEW_LIMIT));
          return;
        }
        const filtered = allLetters.filter(it =>
          (it.code + " " + it.penName + " " + it.topic + " " + it.question + " " + it.reply)
            .toLowerCase()
            .includes(q)
        );
        renderMailboxCards(filtered.slice(0, 6));
      });
    }
  }

  loadTiemNhoMailbox();
});
