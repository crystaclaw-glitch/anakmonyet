
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/yes") {
      return env.ASSETS.fetch(request);
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    let choice;

    try {
      const body = await request.json();
      choice = body.choice;
    } catch {
      return new Response("Invalid JSON", { status: 400 });
    }

    const allowed = [
      "Obviously, Yes!",
      "Fine, Let's Make It Official!"
    ];

    if (!allowed.includes(choice)) {
      return new Response("Bad request", { status: 400 });
    }

    const token = String(env.TG_BOT_TOKEN || "").trim();
    const chat = String(env.TG_CHAT_ID || "").trim();

    if (!token || !chat) {
      return new Response("Telegram credentials missing", {
        status: 500
      });
    }

    const time = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: "Asia/Jakarta"
    }).format(new Date());

    const message =
      `💌 DIA JAWAB YES! ♡\n\n` +
      `Dia pencet: "${choice}"\n` +
      `${time} WIB`;

    try {
      const response = await fetch(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            chat_id: chat,
            text: message
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.ok) {
        return new Response(
          JSON.stringify({
            success: false,
            telegram_error: result.description || "Telegram API failed"
          }),
          {
            status: 502,
            headers: {
              "Content-Type": "application/json"
            }
          }
        );
      }

      return new Response(null, { status: 204 });

    } catch {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Failed to connect to Telegram"
        }),
        { status: 502 }
      );
    }
  }
};
