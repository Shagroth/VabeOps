import type { CourseKey } from "../course-list.ts";
import type { Workshop } from "./sim.ts";
import { aiWorkshops } from "./aie/workshops.ts";
import { ragWorkshops } from "./rag/workshops.ts";
import { opsWorkshops } from "./ops/workshops.ts";
import { designWorkshops } from "./design/workshops.ts";
import { engineerWorkshops, flightWorkshops } from "./foundations.ts";

const byKey: Record<CourseKey, Workshop[]> = {
  ENGINEERS: engineerWorkshops,
  FIRST_FLIGHT: flightWorkshops,
  AI_ENGINEERING: aiWorkshops,
  RAG_ENGINEERING: ragWorkshops,
  PRODUCTION_AGENTS: opsWorkshops,
  DESIGNERS: designWorkshops,
};

export function getWorkshop(course: CourseKey, number: number) {
  return byKey[course][number - 1];
}
