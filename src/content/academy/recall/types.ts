// Short enough for a phone. The task must ask for a decision on a fresh
// situation. The definition can be studied independently of the answer.
export type RecallCard = readonly [term: string, definition: string, prompt: string, answer: string];
export type RecallDeck = readonly [RecallCard, RecallCard, RecallCard, RecallCard];
export type CourseDeck = readonly [RecallDeck, RecallDeck, RecallDeck, RecallDeck, RecallDeck];
