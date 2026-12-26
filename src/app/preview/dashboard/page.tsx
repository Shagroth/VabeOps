import { requirePreviewEnv } from "../guard";
import { ENROLLED_OVERVIEW } from "../fixtures";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { PreviewBanner } from "@/components/PreviewBanner";
import { WorkspaceOverview } from "@/components/workspace/dashboard";

export default async function PreviewDashboardPage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  requirePreviewEnv();
  const { course } = await searchParams;
  const current = ENROLLED_OVERVIEW.courses.find((c) => c.id === course) ?? ENROLLED_OVERVIEW.courses[0];

  return (
    <WorkspaceShell
      active="overview"
      email="preview@example.test"
      canAccessStudio={false}
      courseId={current.id}
      courseKey={current.key}
      breadcrumb={current.cohortName}
    >
      <div className="mx-auto max-w-[1080px]">
        <PreviewBanner label="Обзор — зачисленный участник" />
      </div>
      <WorkspaceOverview data={{ ...ENROLLED_OVERVIEW, initialId: current.id }} />
    </WorkspaceShell>
  );
}
