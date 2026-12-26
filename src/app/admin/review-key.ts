"use server";
import { randomBytes, createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";

export async function manageReviewKey(_previous: string, data: FormData) {
  const { user } = await requireAdmin();
  const where = { userId: user.id };
  if (data.get("action") === "revoke") {
    await prisma.reviewKey.deleteMany({ where });
    revalidatePath("/admin/settings");
    return "";
  }
  if (data.get("action") !== "create") return "";
  const secret = "kg_review_" + randomBytes(32).toString("hex");
  const digest = createHash("sha256").update(secret).digest("hex");
  await prisma.reviewKey.upsert({ where, create: { ...where, digest }, update: { digest, createdAt: new Date() } });
  revalidatePath("/admin/settings");
  return secret;
}
