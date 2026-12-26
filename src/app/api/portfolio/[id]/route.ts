import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { COURSE_LIST } from "@/content/course-list";
import { portfolio } from "@/lib/portfolio";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = (await auth())?.user?.id;
  if (!userId) return new Response(null, { status: 401, headers });
  const { id: cohortId } = await params;
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_cohortId: { userId, cohortId } },
    select: {
      cohort: {
        select: {
          course: true,
          modules: {
            where: { isOpen: true },
            orderBy: { weekNumber: "asc" },
            select: {
              title: true,
              weekNumber: true,
              submissions: {
                where: { userId, status: "ACCEPTED" },
                select: {
                  versions: {
                    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
                    take: 1,
                    select: {
                      content: true,
                      task: true,
                      approach: true,
                      verification: true,
                      rejectedAlternative: true,
                      riskOrLimit: true,
                      revisitCondition: true,
                      conditionsResponse: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
  if (!enrollment) return new Response(null, { status: 404, headers });
  const { course, modules } = enrollment.cohort;
  const accepted = modules.flatMap(({ weekNumber, title, submissions }) => {
    const version = submissions[0]?.versions[0];
    return version ? [{ weekNumber, title, version }] : [];
  });
  if (!accepted.length) return new Response(null, { status: 404, headers });
  return new Response(portfolio(course, accepted), {
    headers: {
      ...headers,
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="kitegrip-${COURSE_LIST[course].art}-portfolio.md"`,
    },
  });
}
