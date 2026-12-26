import { PublicUnit, unitMetadata } from "@/components/academy/PublicUnit";
import { COURSES } from "@/content/course-catalog";

type Props = { params: Promise<{ module: string }> };

export function generateStaticParams() {
  return COURSES.FIRST_FLIGHT.modules.map((m) => ({ module: String(m.number) }));
}

export async function generateMetadata({ params }: Props) {
  return unitMetadata("FIRST_FLIGHT", (await params).module);
}

export default async function UnitPage({ params }: Props) {
  return <PublicUnit courseKey="FIRST_FLIGHT" number={(await params).module} />;
}
