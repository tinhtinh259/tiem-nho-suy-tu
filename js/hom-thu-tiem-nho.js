/* ==========================================================================
   HÒM THƯ TIỆM NHỎ — TRANG LƯU TRỮ (COLLAPSE ACCORDION + PHÂN TRANG)
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const listEl = document.getElementById("archiveLettersList");
  const paginationEl = document.getElementById("archivePagination");
  const searchInput = document.getElementById("archiveSearchInput");
  const statusBar = document.getElementById("archiveStatusBar");

  if (!listEl) return;

  const PAGE_SIZE = 8;
  let allFiles = [];
  let loadedCache = {};
  let filteredItems = null; // null = dùng phân trang theo index.json
  let currentPage = 1;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatReplyMd(raw) {
    return String(raw || "")
      .replace(/\r\n/g, "\n")
      .split(/\n{2,}/)
      .map(p => p.trim())
      .filter(Boolean)
      .map(p => {
        const safe = escapeHtml(p)
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/\*(.+?)\*/g, "<em>$1</em>")
          .replace(/\n/g, "<br>");
        return `<p>${safe}</p>`;
      })
      .join("");
  }

  function parseLetterMd(rawText, fallbackCode) {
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

  async function fetchLetterByFile(fileName) {
    if (loadedCache[fileName]) return loadedCache[fileName];
    const res = await fetch(`data/letters/${fileName}`, { cache: "no-cache" });
    if (!res.ok) return null;
    const raw = await res.text();
    const parsed = parseLetterMd(raw, fileName.replace(/\.md$/i, "").toUpperCase());
    loadedCache[fileName] = parsed;
    return parsed;
  }

  function renderAccordion(items, autoOpenFirst = false) {
    if (!items || items.length === 0) {
      listEl.innerHTML = `<div class="mailbox-empty-state">Không tìm thấy lá thư nào phù hợp. Bạn thử tìm mã khác hoặc viết thư mới gửi Tiệm nhé! 🌿</div>`;
      return;
    }

    listEl.innerHTML = items.map((item, idx) => {
      const openClass = autoOpenFirst && idx === 0 ? " is-open" : "";
      const previewText = item.question.length > 130 ? item.question.slice(0, 127) + "..." : item.question;
      return `
        <article class="archive-accordion-item${openClass}">
          <button type="button" class="archive-accordion-trigger" aria-expanded="${autoOpenFirst && idx === 0 ? "true" : "false"}">
            <div class="archive-trigger-main">
              <div class="archive-trigger-top">
                <span class="mailbox-code-pill">#${escapeHtml(item.code)}</span>
                <span class="mailbox-seal-pill">${escapeHtml(item.seal)}</span>
                <span class="archive-pen-name">Thư của <strong>${escapeHtml(item.penName)}</strong></span>
                ${item.date ? `<span class="mailbox-date">• ${escapeHtml(item.date)}</span>` : ""}
              </div>
              <div class="archive-question-preview">“${escapeHtml(previewText)}”</div>
            </div>
            <span class="archive-chevron" aria-hidden="true">▾</span>
          </button>

          <div class="archive-accordion-body">
            <div class="archive-accordion-inner">
              <div class="mailbox-question-box">
                <div class="mailbox-box-label">✉️ Thư gửi vào khe cửa • ${escapeHtml(item.topic)}</div>
                <p>${escapeHtml(item.question)}</p>
              </div>
              <div class="mailbox-answer-box">
                <div class="mailbox-box-label">🕯️ Hồi âm từ Chủ Tiệm Nhỏ</div>
                <div class="mailbox-answer-body">${formatReplyMd(item.reply)}</div>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join("");

    listEl.querySelectorAll(".archive-accordion-trigger").forEach(btn => {
      btn.addEventListener("click", () => {
        const itemEl = btn.closest(".archive-accordion-item");
        if (!itemEl) return;
        const isOpen = itemEl.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    });
  }

  function renderPagination(totalItems, page) {
    if (!paginationEl) return;
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
    if (totalPages <= 1) {
      paginationEl.innerHTML = "";
      return;
    }

    let html = `<button type="button" class="page-btn" data-page="${page - 1}" ${page <= 1 ? "disabled" : ""}>‹ Trước</button>`;
    for (let p = 1; p <= totalPages; p++) {
      html += `<button type="button" class="page-btn${p === page ? " active" : ""}" data-page="${p}">${p}</button>`;
    }
    html += `<button type="button" class="page-btn" data-page="${page + 1}" ${page >= totalPages ? "disabled" : ""}>Sau ›</button>`;
    paginationEl.innerHTML = html;

    paginationEl.querySelectorAll(".page-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        const targetPage = Number(btn.getAttribute("data-page"));
        if (targetPage >= 1 && targetPage <= totalPages && targetPage !== currentPage) {
          goToPage(targetPage);
          listEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  async function goToPage(page) {
    currentPage = page;
    const sourceList = filteredItems !== null ? filteredItems : allFiles;
    const total = sourceList.length;
    const start = (page - 1) * PAGE_SIZE;
    const slice = sourceList.slice(start, start + PAGE_SIZE);

    let itemsToRender = [];
    if (filteredItems !== null) {
      itemsToRender = slice;
    } else {
      const fetched = await Promise.all(slice.map(f => fetchLetterByFile(f).catch(() => null)));
      itemsToRender = fetched.filter(Boolean);
    }

    if (statusBar) {
      const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
      statusBar.textContent = total > 0
        ? `Hiển thị ${itemsToRender.length} / ${total} lá thư (Trang ${page} / ${totalPages})`
        : "";
    }

    renderAccordion(itemsToRender, filteredItems !== null && itemsToRender.length === 1);
    renderPagination(total, page);
  }

  async function initArchive() {
    if (window.location.protocol === "file:") {
      allFiles = ["tn-001.md"];
      loadedCache["tn-001.md"] = {
        code: "TN-001",
        penName: "Người hay thức khuya",
        date: "07/12/2026",
        topic: "Một nỗi niềm giấu kín",
        seal: "🌙 Ánh Trăng",
        question: "Chủ tiệm ơi, có khi nào mình cố gắng rất nhiều, sống tử tế với mọi người xung quanh, nhưng tối về vẫn thấy lòng trống rỗng và sợ mình đang bị tụt lại phía sau không? Những lúc như vậy mình nên làm gì ạ?",
        reply: "Chào bạn, cảm ơn bạn đã ghé qua và thả lá thư đầu tiên vào Hòm Thư Tiệm Nhỏ.\n\nThật ra, cảm giác trống rỗng vào cuối ngày thường không đến từ việc bạn kém cỏi hay tụt lại phía sau đâu. Nó hay đến khi bạn đã dành quá nhiều năng lượng ban ngày để làm vừa lòng thế giới xung quanh, mà quên mất chưa hỏi thăm chính mình một câu tử tế.\n\nĐêm nay, bạn thử cho phép bản thân được **không phải cố gắng thêm gì nữa** trong 30 phút thôi. Pha một ly nước ấm, cất điện thoại ra xa một chút, và viết xuống một điều nhỏ bé nhất hôm nay bạn đã làm được.\n\nNhịp đi của mỗi người vốn không giống nhau. Chỉ cần bạn vẫn đang bước từng bước nhỏ theo cách của riêng mình, bạn không hề bị bỏ lại phía sau đâu."
      };
      await goToPage(1);
      return;
    }

    try {
      const res = await fetch("data/letters/index.json", { cache: "no-cache" });
      if (res.ok) {
        const files = await res.json();
        if (Array.isArray(files)) allFiles = files.filter(f => typeof f === "string" && f.trim());
      }
    } catch (e) { }

    await goToPage(1);

    if (searchInput) {
      let debounceTimer = null;
      searchInput.addEventListener("input", () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(async () => {
          const q = searchInput.value.trim().toLowerCase().replace(/^#/, "");
          if (!q) {
            filteredItems = null;
            await goToPage(1);
            return;
          }
          const allLoaded = (await Promise.all(allFiles.map(f => fetchLetterByFile(f).catch(() => null)))).filter(Boolean);
          filteredItems = allLoaded.filter(it =>
            (it.code + " " + it.penName + " " + it.topic + " " + it.question + " " + it.reply)
              .toLowerCase()
              .includes(q)
          );
          await goToPage(1);
        }, 180);
      });
    }
  }

  initArchive();
});
