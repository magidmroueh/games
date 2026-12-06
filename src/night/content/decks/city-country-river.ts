import type { CategorySet } from './types';

/** city-country-river: five category names per round. The first set is the classic. */
export const categorySets: readonly CategorySet[] = [
  { id: 'ccr-classic', categories: ['City', 'Country', 'River', 'Name', 'Animal'] },
  {
    id: 'ccr-everyday',
    categories: ['Fruit or vegetable', 'Job', 'Brand', 'Film', 'Something in a kitchen'],
  },
  { id: 'ccr-pick-and-mix', categories: ['Food', 'Colour', 'Sport', 'Song', 'Something in a bag'] },
  {
    id: 'ccr-names-and-treats',
    categories: ["Boy's name", "Girl's name", 'Country', 'Dessert', 'Hobby'],
  },
  {
    id: 'ccr-nature-and-telly',
    categories: ['Animal', 'Plant', 'Book', 'TV show', 'Something cold'],
  },
  {
    id: 'ccr-wardrobe',
    categories: ['Drink', 'Item of clothing', 'Body part', 'Musical instrument', 'Toy'],
  },
  { id: 'ccr-wordsmith', categories: ['Capital city', 'Food', 'Landmark', 'Verb', 'Adjective'] },
  {
    id: 'ccr-school-days',
    categories: [
      'Something in a garden',
      'Fictional character',
      'Breakfast food',
      'Holiday destination',
      'Something in a school',
    ],
  },
  { id: 'ccr-snack-break', categories: ['Job', 'Animal', 'Something round', 'Game', 'Snack'] },
  {
    id: 'ccr-heroes',
    categories: ['City', 'Pizza topping', 'Hero or villain', 'Something soft', 'Sport'],
  },
  {
    id: 'ccr-outdoors',
    categories: ['Animal', 'Tree or flower', 'Bird', 'Weather word', 'Something outdoors'],
  },
  {
    id: 'ccr-screen-and-stage',
    categories: ['Film', 'Song', 'Band or musician', 'TV show', 'Book'],
  },
  { id: 'ccr-menu', categories: ['Fruit', 'Vegetable', 'Dish', 'Drink', 'Dessert'] },
  {
    id: 'ccr-travel',
    categories: ['Country', 'City', 'Holiday item', 'Language', 'Way to travel'],
  },
  {
    id: 'ccr-home',
    categories: [
      'Something in a bathroom',
      'Furniture',
      'Something in a bedroom',
      'Household chore',
      'Appliance',
    ],
  },
  {
    id: 'ccr-active',
    categories: ['Sport', 'Something you wear', 'Body part', 'Exercise', 'Game'],
  },
  {
    id: 'ccr-party',
    categories: ['Party food', 'Party game', 'Song', 'Present idea', 'Fancy-dress costume'],
  },
  {
    id: 'ccr-something',
    categories: [
      'Something red',
      'Something sticky',
      'Something loud',
      'Something small',
      'Something heavy',
    ],
  },
  { id: 'ccr-high-street', categories: ['Job', 'Hobby', 'Brand', 'Shop', 'Something in a car'] },
  { id: 'ccr-name-place-thing', categories: ['Name', 'Animal', 'Thing', 'Place', 'Food'] },
];
