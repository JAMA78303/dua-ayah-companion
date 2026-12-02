export type SituationGroup = "heart" | "day";

/** Situations the Sunnah duas are grouped by (sunnah_duas.situation), in display order. */
export const SUNNAH_SITUATIONS = [
  { slug: "worry", title: "When you're worried or grieving", short: "Worry & grief", group: "heart" },
  { slug: "distress", title: "In distress", short: "Distress", group: "heart" },
  { slug: "fear", title: "When you're afraid", short: "Fear", group: "heart" },
  { slug: "hardship", title: "When things are hard", short: "Hardship", group: "heart" },
  { slug: "debt", title: "When you're in debt", short: "Debt", group: "heart" },
  { slug: "illness", title: "When you're in pain or someone is ill", short: "Pain & illness", group: "heart" },
  { slug: "loss", title: "When tragedy strikes", short: "Loss", group: "heart" },
  { slug: "deceased", title: "For those who have passed away", short: "The departed", group: "heart" },
  { slug: "forgiveness", title: "Seeking forgiveness", short: "Forgiveness", group: "heart" },
  { slug: "asking", title: "When you're asking Allah for something", short: "Asking", group: "heart" },
  { slug: "decision", title: "Before a decision (Istikharah)", short: "Istikharah", group: "heart" },
  { slug: "doubt", title: "When doubts come", short: "Doubts", group: "heart" },
  { slug: "anger", title: "When you're angry", short: "Anger", group: "heart" },
  { slug: "fasting", title: "When you're fasting and someone is rude to you", short: "Fasting", group: "heart" },
  { slug: "gratitude", title: "When good things happen", short: "Gratitude", group: "heart" },
  { slug: "waking", title: "When you wake up", short: "Waking up", group: "day" },
  { slug: "sleeping", title: "Before you sleep", short: "Sleep", group: "day" },
  { slug: "leaving-home", title: "Leaving home", short: "Leaving home", group: "day" },
  { slug: "eating", title: "Eating", short: "Eating", group: "day" },
  { slug: "dressing", title: "Getting dressed", short: "Dressing", group: "day" },
  { slug: "travel", title: "Setting out on a journey", short: "Travel", group: "day" },
  { slug: "weather", title: "Rain and wind", short: "Rain & wind", group: "day" },
  { slug: "restroom", title: "Using the toilet", short: "Toilet", group: "day" },
  { slug: "sneezing", title: "When someone sneezes", short: "Sneezing", group: "day" },
  { slug: "gathering", title: "Leaving a gathering", short: "Gatherings", group: "day" },
] as const satisfies readonly { slug: string; title: string; short: string; group: SituationGroup }[];

export const SITUATION_GROUPS: { id: SituationGroup; title: string; blurb: string }[] = [
  { id: "heart", title: "For the heart", blurb: "For worry, fear, loss, anger and the moments that weigh on us." },
  { id: "day", title: "Through the day", blurb: "Short duas for waking, sleeping, eating, travel and the ordinary moments." },
];

export function situationTitle(slug: string): string {
  return SUNNAH_SITUATIONS.find((situation) => situation.slug === slug)?.title ?? "From the Sunnah";
}
