// テスト送信の受け口 + Museポーリング用エンドポイント
// /api/submit  POST {message} → KVに保存
// /api/latest  GET  ?token=... → 最新の送信を返す（トークンはハッシュ照合）
// それ以外は静的アセット（Astroのビルド結果）を配信

const TOKEN_HASH =
  "d37621dc9749f7dbef1bfe8ba956735130c8ab8f129752052fd9aa3f14f61f8a";

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return [...new Uint8Array(buf)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 書き込み無効化中（再開時はこのブロックを消す）
    if (url.pathname === "/api/submit" && request.method === "POST") {
      return Response.json(
        { ok: false, error: "disabled" },
        { status: 403 },
      );
    }

    if (false && url.pathname === "/api/submit" && request.method === "POST") {
      let message = "";
      try {
        const body = await request.json();
        message = String(body.message ?? "").slice(0, 500);
      } catch {
        return Response.json({ ok: false, error: "bad json" }, { status: 400 });
      }
      if (!message.trim()) {
        return Response.json({ ok: false, error: "empty" }, { status: 400 });
      }
      const entry = { message, at: new Date().toISOString() };
      await env.SUBMISSIONS.put("latest", JSON.stringify(entry));
      await env.SUBMISSIONS.put(`log:${entry.at}`, JSON.stringify(entry));
      return Response.json({ ok: true, at: entry.at });
    }

    // ポーリング検知用: 本文は返さず最新送信時刻だけ返す
    if (url.pathname === "/api/status" && request.method === "GET") {
      const latest = await env.SUBMISSIONS.get("latest");
      return Response.json({
        ok: true,
        at: latest ? JSON.parse(latest).at : null,
      });
    }

    if (url.pathname === "/api/latest" && request.method === "GET") {
      const token = url.searchParams.get("token") ?? "";
      if ((await sha256Hex(token)) !== TOKEN_HASH) {
        return Response.json({ ok: false }, { status: 403 });
      }
      const latest = await env.SUBMISSIONS.get("latest");
      return Response.json({ ok: true, latest: latest ? JSON.parse(latest) : null });
    }

    return env.ASSETS.fetch(request);
  },
};
