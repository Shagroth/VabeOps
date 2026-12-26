import { PublicUnit, unitMetadata } from "@/components/academy/PublicUnit";
import { COURSES } from "@/content/course-catalog";

type Props = { params: Promise<{ module: string }> };

export function generateStaticParams() {
  return COURSES.ENGINEERS.modules.map((m) => ({ module: String(m.number) }));
}

export async function generateMetadata({ params }: Props) {
  return unitMetadata("ENGINEERS", (await params).module);
}

export default async function UnitPage({ params }: Props) {
  return <PublicUnit courseKey="ENGINEERS" number={(await params).module} />;
}
