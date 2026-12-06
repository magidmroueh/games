import type { FeelingsContent } from '../feelings.types';

/**
 * Gentle, everyday situations. No loss of life, no harm, nothing frightening.
 * `accept` lists every fair feeling, so a child is never told a reasonable feeling is wrong.
 */
export const feelings: FeelingsContent = {
  feelingNames: {
    happy: 'Happy',
    sad: 'Sad',
    angry: 'Angry',
    worried: 'Worried',
    surprised: 'Surprised',
    calm: 'Calm',
    proud: 'Proud',
    shy: 'Shy',
  },
  situations: [
    // Level 1: one clear feeling, with a picture. Faces: happy, sad, angry, surprised.
    { id: 'cake', level: 1, text: 'Ana gets a birthday cake.', icon: 'cake', accept: ['happy', 'surprised', 'proud'] },
    { id: 'icecream', level: 1, text: 'Leo’s ice cream falls on the ground.', icon: 'icecream', accept: ['sad', 'angry', 'surprised'] },
    { id: 'tower', level: 1, text: 'Someone knocks over Sam’s block tower.', icon: 'tower', accept: ['angry', 'sad', 'surprised'] },
    { id: 'gift', level: 1, text: 'Ava opens a present she did not expect.', icon: 'gift', accept: ['surprised', 'happy'] },
    { id: 'moved', level: 1, text: 'Mia’s friend moved away.', icon: 'house', accept: ['sad', 'worried'] },
    { id: 'balloon', level: 1, text: 'Zoe’s balloon floats up into the sky.', icon: 'balloon', accept: ['sad', 'surprised'] },
    { id: 'crayons', level: 1, text: 'Someone takes Omar’s crayons without asking.', icon: 'crayons', accept: ['angry', 'sad'] },
    { id: 'snow', level: 1, text: 'Lily wakes up and sees snow outside!', icon: 'snow', accept: ['surprised', 'happy'] },
    { id: 'park', level: 1, text: 'Ben plays ball in the park with friends.', icon: 'ball', accept: ['happy', 'calm'] },
    { id: 'sandcastle', level: 1, text: 'A wave washes away Ella’s sandcastle.', icon: 'sandcastle', accept: ['sad', 'surprised', 'angry'] },
    { id: 'queue', level: 1, text: 'Someone pushes in front of Kai in the line.', icon: 'queue', accept: ['angry'] },
    { id: 'grandma', level: 1, text: 'Grandma comes to visit Noor.', icon: 'grandma', accept: ['happy', 'surprised', 'calm'] },

    // Level 2: all eight feelings.
    { id: 'puzzle', level: 2, text: 'Ravi finishes a big puzzle all by himself.', icon: 'puzzle', accept: ['proud', 'happy'] },
    { id: 'bike', level: 2, text: 'Finn rides his bike without help for the first time.', icon: 'bike', accept: ['proud', 'happy', 'surprised'] },
    { id: 'clouds', level: 2, text: 'Jonah lies in the grass, watching clouds drift by.', icon: 'cloud', accept: ['calm', 'happy'] },
    { id: 'teddy', level: 2, text: 'Amara can’t find her favourite teddy at bedtime.', icon: 'teddy', accept: ['worried', 'sad'] },
    { id: 'new-kids', level: 2, text: 'Tess walks into a room full of children she doesn’t know.', icon: 'school', accept: ['shy', 'worried'] },
    { id: 'sing', level: 2, text: 'It is Nora’s turn to sing for the class.', icon: 'stage', accept: ['shy', 'worried', 'happy', 'proud'] },
    { id: 'chair', level: 2, text: 'Someone keeps kicking the back of Ana’s chair.', icon: 'chair', accept: ['angry'] },
    { id: 'rain-book', level: 2, text: 'Max reads a book while rain taps softly on the window.', icon: 'book', accept: ['calm', 'happy'] },
    { id: 'shoes', level: 2, text: 'Ella helps her little brother tie his shoes.', icon: 'shoes', accept: ['proud', 'happy'] },
    { id: 'friend-busy', level: 2, text: 'Theo’s best friend can’t come to play today.', icon: 'house', accept: ['sad'] },
    { id: 'test', level: 2, text: 'Sami has a spelling test tomorrow.', icon: 'pencil', accept: ['worried', 'calm'] },
    { id: 'drawing-wall', level: 2, text: 'Lucy’s teacher hangs her drawing on the wall.', icon: 'picture', accept: ['proud', 'happy', 'surprised'] },
    { id: 'pop', level: 2, text: 'A balloon pops with a loud bang next to Leo.', icon: 'pop', accept: ['surprised', 'worried'] },
    { id: 'hello', level: 2, text: 'A new neighbour says hello, and Pia hides behind her dad.', icon: 'wave', accept: ['shy'] },

    // Level 3: mixed feelings. Pick two that fit together.
    { id: 'first-day', level: 3, text: 'It is Ada’s first day at a new school.', icon: 'school', accept: ['worried', 'happy', 'shy', 'surprised'] },
    { id: 'goal', level: 3, text: 'Kofi’s team loses the match, but he scores a goal.', icon: 'goal', accept: ['sad', 'proud', 'happy'] },
    { id: 'new-house', level: 3, text: 'Mei is moving to a new house with a big garden.', icon: 'house', accept: ['happy', 'sad', 'worried', 'surprised'] },
    { id: 'baby', level: 3, text: 'Elias meets his new baby sister.', icon: 'baby', accept: ['happy', 'surprised', 'proud', 'shy'] },
    { id: 'sorry', level: 3, text: 'A friend breaks Leo’s toy, then says sorry.', icon: 'sorry', accept: ['angry', 'sad', 'calm'] },
    { id: 'play', level: 3, text: 'Zara steps on stage for the school play.', icon: 'stage', accept: ['worried', 'shy', 'proud', 'happy'] },
    { id: 'party', level: 3, text: 'Iris has a surprise party with lots of people she doesn’t know.', icon: 'party', accept: ['surprised', 'happy', 'shy'] },
    { id: 'pool', level: 3, text: 'Ben jumps into the pool for the first time, even though he was nervous.', icon: 'pool', accept: ['proud', 'worried', 'happy'] },
    { id: 'goodbye', level: 3, text: 'Nia says goodbye to her cousin after a fun holiday.', icon: 'goodbye', accept: ['happy', 'sad'] },
    { id: 'puppy', level: 3, text: 'Hugo’s puppy chews his shoe, then cuddles up to him.', icon: 'puppy', accept: ['angry', 'happy', 'surprised', 'calm'] },
    { id: 'race', level: 3, text: 'Rosa does not win the race, but she runs her fastest ever.', icon: 'race', accept: ['proud', 'sad', 'happy'] },
    { id: 'sandcastle-again', level: 3, text: 'A wave knocks down Owen’s sandcastle, so his sister helps build a bigger one.', icon: 'sandcastle', accept: ['sad', 'happy', 'calm', 'angry'] },
  ],
  weatherNames: {
    sunny: 'Sunny',
    cloudy: 'Cloudy',
    foggy: 'Foggy',
    rainy: 'Rainy',
    stormy: 'Stormy',
    windy: 'Windy',
  },
  ideaNames: {
    breath: 'Take a deep breath',
    water: 'Drink some water',
    stretch: 'Have a stretch',
    draw: 'Draw it',
    hug: 'Hug someone',
    grownUp: 'Tell a grown-up',
  },
};
