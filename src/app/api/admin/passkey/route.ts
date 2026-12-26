import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { siteUrl } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "passkey-server";

const invalid = () => Response.json({ ok: false }, { status: 400, headers: { "Cache-Control": "no-store" } });
const lifetime = 120;

export async function POST(req: Request) {
  const site = new URL(process.env.AUTH_URL || siteUrl());
  const secure = site.protocol === "https:";
  if (
    (!secure && !["localhost", "127.0.0.1"].includes(site.hostname)) ||
    req.headers.get("origin") !== site.origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return invalid();
  const jar = await cookies();
  const opts = { secure, httpOnly: true, sameSite: "lax" as const, path: "/" };
  const cookie = (secure ? "__Host-" : "") + "kg-passkey";
  try {
    const { mode, stage, response } = await req.json();
    if (!["login", "register"].includes(mode)) return invalid();
    const register = mode === "register";
    const session = await auth();
    if (register && session?.user?.role !== "ADMIN") return invalid();
    const userId = register ? session!.user.id : "login";
    const scope = "kg-passkey:" + mode + ":" + userId + ":";
    const rpID = site.hostname;
    if (stage === "start") {
      const options = register
        ? await generateRegistrationOptions({
            rpName: "KiteGrip",
            rpID,
            userName: session!.user.email!,
            userID: new TextEncoder().encode(userId),
            authenticatorSelection: { residentKey: "required", userVerification: "required" },
            excludeCredentials: await prisma.adminPasskey.findMany({ where: { userId }, select: { id: true } }),
          })
        : await generateAuthenticationOptions({ rpID, userVerification: "required" });
      const binding = randomBytes(24).toString("base64url");
      await prisma.verificationToken.deleteMany({
        where: { identifier: { startsWith: "kg-passkey:" }, expires: { lt: new Date() } },
      });
      await prisma.verificationToken.create({
        data: {
          identifier: scope + binding,
          token: options.challenge,
          expires: new Date(Date.now() + lifetime * 1000),
        },
      });
      jar.set(cookie, binding, { ...opts, maxAge: lifetime, sameSite: "strict" });
      return Response.json(options, { headers: { "Cache-Control": "no-store" } });
    }
    const binding = jar.get(cookie)?.value;
    if (stage !== "finish" || !binding || !response?.id) return invalid();
    jar.delete(cookie);
    const key = { identifier: scope + binding, expires: { gt: new Date() } };
    const challenge = await prisma.verificationToken.findFirst({ where: key });
    if (
      !challenge ||
      (await prisma.verificationToken.deleteMany({ where: { ...key, token: challenge.token } })).count !== 1
    )
      return invalid();
    const check = {
      response,
      expectedChallenge: challenge.token,
      expectedOrigin: site.origin,
      expectedRPID: rpID,
      requireUserVerification: true,
    };
    if (register) {
      const result = await verifyRegistrationResponse(check);
      if (!result.verified || !result.registrationInfo) return invalid();
      const { id, publicKey, counter } = result.registrationInfo.credential;
      await prisma.adminPasskey.create({ data: { id, userId, publicKey: new Uint8Array(publicKey), counter } });
    } else {
      const saved = await prisma.adminPasskey.findUnique({
        where: { id: response.id },
        include: { user: { select: { role: true } } },
      });
      if (saved?.user.role !== "ADMIN") return invalid();
      const result = await verifyAuthenticationResponse({
        ...check,
        credential: {
          id: saved.id,
          publicKey: new Uint8Array(saved.publicKey),
          counter: Number(saved.counter),
        },
      });
      if (!result.verified) return invalid();
      const sessionToken = randomBytes(32).toString("hex");
      const expires = new Date(Date.now() + 30 * 86400_000);
      await prisma.$transaction(async (tx) => {
        await tx.adminPasskey.update({
          where: { id: saved.id, counter: saved.counter },
          data: { counter: result.authenticationInfo.newCounter },
        });
        await tx.session.create({ data: { sessionToken, userId: saved.userId, expires } });
      });
      // Auth.js database session. Every admin page and action still checks the live role.
      jar.set((secure ? "__Secure-" : "") + "authjs.session-token", sessionToken, { ...opts, expires });
    }
    return Response.json({ ok: true });
  } catch {
    return invalid();
  }
}
