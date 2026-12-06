import type { MemoryContent } from '../memory.types';

export const memory: MemoryContent = {
  pairThings: [
    { id: 'sun', name: 'sun' },
    { id: 'moon', name: 'moon' },
    { id: 'star', name: 'star' },
    { id: 'leaf', name: 'leaf' },
    { id: 'fish', name: 'fish' },
    { id: 'boat', name: 'boat' },
    { id: 'apple', name: 'apple' },
    { id: 'flower', name: 'flower' },
    { id: 'kite', name: 'kite' },
    { id: 'shell', name: 'shell' },
  ],
  // Names for animal young. Source: Merriam-Webster Dictionary entries for kitten, puppy, calf, lamb,
  // duckling, chick, piglet and tadpole (each defined as the young of that animal).
  animals: [
    { id: 'cat', name: 'cat', young: 'kitten' },
    { id: 'dog', name: 'dog', young: 'puppy' },
    { id: 'cow', name: 'cow', young: 'calf' },
    { id: 'sheep', name: 'sheep', young: 'lamb' },
    { id: 'duck', name: 'duck', young: 'duckling' },
    { id: 'hen', name: 'hen', young: 'chick' },
    { id: 'pig', name: 'pig', young: 'piglet' },
    { id: 'frog', name: 'frog', young: 'tadpole' },
  ],
};
