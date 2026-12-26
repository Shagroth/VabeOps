import { test } from "node:test";
import assert from "node:assert/strict";
import { magicLinkEmailHtml, magicLinkEmailText } from "./magic-link-email.ts";

test("magicLinkEmailHtml includes the sign-in link and escapes the host", () => {
  const out = magicLinkEmailHtml({
    url: "https://vabeops.example.com/callback?token=abc",
    host: "vabeops.example.com",
  });
  assert.match(out, /href="https:\/\/vabeops\.example\.com\/callback\?token=abc"/);
  assert.match(out, /vabeops&#8203;\.example&#8203;\.com/);
});

test("magicLinkEmailText contains the link on its own line", () => {
  const out = magicLinkEmailText({
    url: "https://vabeops.example.com/callback?token=abc",
    host: "vabeops.example.com",
  });
  assert.match(out, /^Вход в KiteGrip · vabeops\.example\.com\n/);
  assert.match(out, /https:\/\/vabeops\.example\.com\/callback\?token=abc/);
});

test("The Russian HTML invitation escapes the URL without losing its query string", () => {
  const out = magicLinkEmailHtml({ url: 'https://example.org/entry?k=1&name="hi"', host: "example.org" });
  assert.match(out, /k=1&amp;name=&quot;hi&quot;/);
  assert.match(out, /Войти в KiteGrip/);
});
