import { requireRole } from "@/lib/require-role";

export async function requireAdmin(destination?: string) {
  return requireRole(["ADMIN"], destination);
}
