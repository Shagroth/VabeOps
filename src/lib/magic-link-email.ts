function escapeMarkup(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const intro = "Эта ссылка откроет твой кабинет. Она действует один раз.";
const privacy = "Сохрани письмо у себя. Если ты не запрашивал вход и не подавал заявку, просто удали это письмо.";

export function magicLinkEmailHtml({ url, host }: { url: string; host: string }) {
  const domain = escapeMarkup(host).replaceAll(".", "&#8203;.");
  return `<!doctype html>
<html lang="ru"><body style="margin:0;background:#f4f7fe;font-family:Arial,Helvetica,sans-serif;color:#16213f">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" style="padding:36px 14px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:540px;background:#fff;border-radius:22px;border:1px solid #e1e7f3">
<tr><td style="padding:32px">
<div style="font-size:22px;color:#2652cc;font-weight:700">kitegrip</div>
<h1 style="font-size:28px;margin:32px 0 12px;letter-spacing:-0.7px;line-height:34px">Вход в школу</h1>
<p style="font-size:16px;line-height:25px;margin:0 0 24px;color:#41526f">${intro}</p>
<a href="${escapeMarkup(url)}" style="background:#2956cd;color:#fff;border-radius:12px;text-decoration:none;display:inline-block;padding:15px 24px;font-size:16px;font-weight:bold">Войти в KiteGrip &nbsp;→</a>
<p style="font-size:14px;line-height:21px;margin:28px 0 0;padding-top:20px;border-top:1px solid #e5eaf4;color:#566988">${privacy}</p>
<div style="font-size:13px;color:#566988;margin-top:20px">${domain}</div>
</td></tr></table></td></tr></table></body></html>`;
}

export function magicLinkEmailText({ url, host }: { url: string; host: string }) {
  return ["Вход в KiteGrip · " + host, "", intro, "", url, "", privacy].join("\n");
}
