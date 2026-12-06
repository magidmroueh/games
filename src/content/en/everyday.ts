import type { EverydayContent } from '../everyday.types';

export const everyday: EverydayContent = {
  // A simple child's day, in order. Each has a picture in the my-day game.
  dayEvents: [
    { id: 'wake', name: 'Wake up' },
    { id: 'breakfast', name: 'Breakfast' },
    { id: 'lunch', name: 'Lunch' },
    { id: 'play', name: 'Play outside' },
    { id: 'dinner', name: 'Dinner' },
    { id: 'sleep', name: 'Sleep' },
  ],
  // The week starts on Monday, as in ISO 8601 and most of Europe.
  weekdays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  months: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
  // Meteorological seasons for the northern hemisphere (Met Office, "When does spring start?"):
  // spring March–May, summer June–August, autumn September–November, winter December–February.
  seasons: [
    { id: 'spring', name: 'Spring', months: [2, 3, 4] },
    { id: 'summer', name: 'Summer', months: [5, 6, 7] },
    { id: 'autumn', name: 'Autumn', months: [8, 9, 10] },
    { id: 'winter', name: 'Winter', months: [11, 0, 1] },
  ],
  // Market stall goods. Prices are made up by the game, so there are no facts here.
  market: {
    items: [
      { id: 'apples', name: 'Apples' },
      { id: 'bread', name: 'Bread' },
      { id: 'milk', name: 'Milk' },
      { id: 'cheese', name: 'Cheese' },
      { id: 'eggs', name: 'Eggs' },
      { id: 'carrots', name: 'Carrots' },
      { id: 'bananas', name: 'Bananas' },
      { id: 'tomatoes', name: 'Tomatoes' },
      { id: 'lemons', name: 'Lemons' },
      { id: 'pears', name: 'Pears' },
      { id: 'juice', name: 'Juice' },
      { id: 'grapes', name: 'Grapes' },
    ],
  },
};
