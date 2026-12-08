async function hashClientIp(request) {
  const rawIp =
    request.headers.get("CF-Connecting-IP") ||
    (request.headers.get("X-Forwarded-For") || "").split(",")[0].trim();
  if (!rawIp) return "";

  const data = new TextEncoder().encode(`tiemnhosuytu:v1:${rawIp}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest).slice(0, 8))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // API nhận thư & lời nhắn từ website (/api/mailbox) -> lưu thẳng vào Cloudflare KV
    if (url.pathname === "/api/mailbox") {
      const corsHeaders = {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      };

      if (request.method !== "POST") {
        return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
          status: 405,
          headers: corsHeaders
        });
      }

      if (!env.BOOK_LIKES) {
        return new Response(JSON.stringify({ ok: false, error: "KV not configured" }), {
          status: 503,
          headers: corsHeaders
        });
      }

      let payload = {};
      try {
        payload = await request.json();
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: "Invalid JSON" }), {
          status: 400,
          headers: corsHeaders
        });
      }

      const message = String(payload.message || "").trim();
      if (!message) {
        return new Response(JSON.stringify({ ok: false, error: "Empty message" }), {
          status: 400,
          headers: corsHeaders
        });
      }

      const extra = payload.extraData && typeof payload.extraData === "object" ? payload.extraData : {};
      const code = String(extra["Mã Lá Thư"] || "").trim().replace(/[^a-zA-Z0-9_-]/g, "");
      const key = `inbox:${code || Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      const record = {
        formType: String(payload.formType || "Tin Nhắn Website").slice(0, 80),
        senderName: String(payload.senderName || "Ẩn danh").slice(0, 120),
        senderEmail: String(payload.senderEmail || "").slice(0, 160),
        subject: String(payload.subject || "").slice(0, 200),
        message: message.slice(0, 8000),
        extraData: extra,
        receivedAt: new Date().toISOString()
      };

      await env.BOOK_LIKES.put(key, JSON.stringify(record));
      return new Response(JSON.stringify({ ok: true, id: key }), {
        status: 200,
        headers: corsHeaders
      });
    }

    // API thả tim cho từng quyển sách (/api/likes)
    if (url.pathname === "/api/likes") {
      const corsHeaders = {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      };

      // Nếu chưa gắn KV binding BOOK_LIKES trên Cloudflare Dashboard -> trả về an toàn
      if (!env.BOOK_LIKES) {
        return new Response(
          JSON.stringify({ ok: false, configured: false, count: 0 }),
          { status: 200, headers: corsHeaders }
        );
      }

      if (request.method === "GET") {
        const bookId = (url.searchParams.get("id") || "").trim().slice(0, 64);
        if (!bookId || !/^[a-zA-Z0-9_-]+$/.test(bookId)) {
          return new Response(JSON.stringify({ ok: false, error: "Invalid book id" }), {
            status: 400,
            headers: corsHeaders
          });
        }

        const ipHash = await hashClientIp(request);
        const countKey = `book:${bookId}`;
        const voterKey = ipHash ? `voter:${bookId}:${ipHash}` : "";

        const [rawCount, voterFlag] = await Promise.all([
          env.BOOK_LIKES.get(countKey),
          voterKey ? env.BOOK_LIKES.get(voterKey) : Promise.resolve(null)
        ]);

        const count = rawCount ? Math.max(0, parseInt(rawCount, 10) || 0) : 0;
        const liked = voterKey ? Boolean(voterFlag) : undefined;

        return new Response(
          JSON.stringify({ ok: true, configured: true, id: bookId, count, liked }),
          { status: 200, headers: corsHeaders }
        );
      }

      if (request.method === "POST") {
        let payload = {};
        try {
          payload = await request.json();
        } catch (e) {
          return new Response(JSON.stringify({ ok: false, error: "Invalid JSON" }), {
            status: 400,
            headers: corsHeaders
          });
        }

        const bookId = String(payload.id || "").trim().slice(0, 64);
        const action = payload.action === "unlike" ? "unlike" : "like";
        if (!bookId || !/^[a-zA-Z0-9_-]+$/.test(bookId)) {
          return new Response(JSON.stringify({ ok: false, error: "Invalid book id" }), {
            status: 400,
            headers: corsHeaders
          });
        }

        const ipHash = await hashClientIp(request);
        const countKey = `book:${bookId}`;
        const voterKey = ipHash ? `voter:${bookId}:${ipHash}` : "";

        const [rawCount, voterFlag] = await Promise.all([
          env.BOOK_LIKES.get(countKey),
          voterKey ? env.BOOK_LIKES.get(voterKey) : Promise.resolve(null)
        ]);

        const prev = rawCount ? Math.max(0, parseInt(rawCount, 10) || 0) : 0;
        let next = prev;
        let liked = action === "like";

        if (voterKey) {
          const alreadyLiked = Boolean(voterFlag);
          if (action === "like") {
            if (!alreadyLiked) {
              next = prev + 1;
              await Promise.all([
                env.BOOK_LIKES.put(countKey, String(next)),
                env.BOOK_LIKES.put(voterKey, "1")
              ]);
            }
            liked = true;
          } else {
            if (alreadyLiked) {
              next = Math.max(0, prev - 1);
              await Promise.all([
                env.BOOK_LIKES.put(countKey, String(next)),
                env.BOOK_LIKES.delete(voterKey)
              ]);
            }
            liked = false;
          }
        } else {
          next = action === "unlike" ? Math.max(0, prev - 1) : prev + 1;
          await env.BOOK_LIKES.put(countKey, String(next));
        }

        return new Response(
          JSON.stringify({ ok: true, configured: true, id: bookId, count: next, liked }),
          { status: 200, headers: corsHeaders }
        );
      }

      return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
        status: 405,
        headers: corsHeaders
      });
    }

    // Toàn bộ các đường dẫn khác -> phục vụ file tĩnh bình thường
    return env.ASSETS.fetch(request);
  }
};
