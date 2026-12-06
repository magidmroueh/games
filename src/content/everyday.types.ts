/** Everyday life topic content: the parts of a day, the calendar, and a market stall. */

/** Picture cards for the parts of a day. Their order in the content is the order of a day. */
export const DAY_EVENTS = ['wake', 'breakfast', 'lunch', 'play', 'dinner', 'sleep'] as const;
export type DayEvent = (typeof DAY_EVENTS)[number];

export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
export type Season = (typeof SEASONS)[number];

export interface SeasonInfo {
  id: Season;
  name: string;
  /** Month numbers, 0 = January. */
  months: number[];
}

export interface EverydayContent {
  /** One entry per DAY_EVENTS id, in the order they happen in a day. */
  dayEvents: { id: DayEvent; name: string }[];
  /** The seven days, starting on Monday. */
  weekdays: string[];
  /** The twelve months, starting in January. */
  months: string[];
  /** The four seasons, in order, each with its three months. */
  seasons: SeasonInfo[];
  market: MarketContent;
}

/** Things on the market stall. Each id has a picture in the market-list game. */
export const MARKET_ITEMS = [
  'apples', 'bread', 'milk', 'cheese', 'eggs', 'carrots', 'bananas', 'tomatoes', 'lemons', 'pears', 'juice', 'grapes',
] as const;
export type MarketItem = (typeof MARKET_ITEMS)[number];

export interface MarketContent {
  /** One entry per MARKET_ITEMS id: the name as it reads on a shopping list. */
  items: { id: MarketItem; name: string }[];
}
