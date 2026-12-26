import type { CourseKey } from "../../course-list.ts";
import type { CourseDeck, RecallDeck } from "./types.ts";
import { engineeringDeck } from "./engineering.ts";
import { flightDeck } from "./flight.ts";
import { aieDeck } from "./aie.ts";
import { ragDeck } from "./rag.ts";
import { opsDeck } from "./ops.ts";
import { designDeck } from "./design.ts";

const cards: Record<CourseKey, CourseDeck> = {
  ENGINEERS: engineeringDeck,
  FIRST_FLIGHT: flightDeck,
  AI_ENGINEERING: aieDeck,
  RAG_ENGINEERING: ragDeck,
  PRODUCTION_AGENTS: opsDeck,
  DESIGNERS: designDeck,
};

// Server callers pass only the deck for an available module.
export function getDeck(course: CourseKey, number: number): RecallDeck {
  const deck = cards[course][number - 1];
  if (!deck) throw new RangeError("Unknown module");
  return deck;
}
