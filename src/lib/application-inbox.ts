import "server-only";
import { notifyAdminEmail } from "./env";
import { prisma } from "./prisma";

// Resolve on the server, including for test deliveries. Never accept a recipient from a form.
export async function applicationInbox() {
  const explicit = notifyAdminEmail();
  if (explicit) return { recipient: explicit, explicit: true };
  const admin = await prisma.user.findFirst({
    where: { role: "ADMIN" },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    select: { email: true },
  });
  return { recipient: admin?.email, explicit: false };
}
