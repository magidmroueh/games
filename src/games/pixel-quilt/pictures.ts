/**
 * Original simple pixel pictures. '.' is an empty square; 'a'–'d' are colour slots that the
 * generator fills with palette colours. Every row has exactly `size` characters.
 */
export interface PixelPicture {
  size: 6 | 8 | 10;
  rows: readonly string[];
}

export const PICTURES: readonly PixelPicture[] = [
  // 6 × 6, two colours (L1)
  { size: 6, rows: ['.a..a.', 'abaaaa', 'aaaaaa', '.aaaa.', '..aa..', '......'] }, // heart
  { size: 6, rows: ['..aa..', '.aaaa.', 'aaaaaa', '.aaaa.', '..bb..', '..bb..'] }, // tree
  { size: 6, rows: ['.aaaa.', 'abaaba', 'aaaaaa', '..bb..', '..bb..', '.bbbb.'] }, // mushroom
  { size: 6, rows: ['...a..', '..aa..', '.aaa..', '...a..', 'bbbbbb', '.bbbb.'] }, // boat
  { size: 6, rows: ['a....a', 'aa..aa', 'aaaaaa', 'abaaba', 'aaaaaa', '.aaaa.'] }, // cat
  { size: 6, rows: ['..aa..', '.aaaa.', 'aaaaaa', '.bbbb.', '.b.bb.', '.b.bb.'] }, // house
  { size: 6, rows: ['......', '.aaa.a', 'abaaaa', '.aaa.a', '......', 'bb..bb'] }, // fish
  { size: 6, rows: ['..a...', '.aba..', '..a...', '..b.a.', '..bab.', '..b.a.'] }, // two flowers
  // 8 × 8, four colours (L2)
  { size: 8, rows: ['..aaaa..', '.aabbaa.', '.aabbaa.', '..aaaa..', '...cc...', '.c.cc.c.', '.dddddd.', '..dddd..'] }, // flower pot
  { size: 8, rows: ['...aa...', '..aaaa..', '..abba..', '..abba..', '..aaaa..', '.caaaac.', 'cc.dd.cc', '...dd...'] }, // rocket
  { size: 8, rows: ['...a..bb', '..aaa.bb', '.aaaaa..', 'aaaaaaa.', '.ccccc..', '.cdccc..', '.cccdc..', '.cccdc..'] }, // house and sun
  { size: 8, rows: ['.a....a.', '.aaaaaa.', 'abbaabba', 'abcaabca', 'aaaddaaa', '.aaaaaa.', '.aaaaaa.', '..d..d..'] }, // owl
  { size: 8, rows: ['...aa...', '..abaa..', '.aaaaba.', '.cccccc.', '..dddd..', '..dddd..', '...dd...', '...dd...'] }, // ice cream
  { size: 8, rows: ['........', '.aa..aa.', 'abbaabba', 'abbbbbba', '.abbbba.', '..abba..', 'c..aa..d', 'cc....dd'] }, // heart and leaves
  // 10 × 10, three colours (L3)
  { size: 10, rows: ['....a.....', '....aa....', '....aaa...', '....aaaa..', '....a.....', 'bbbbbbbbbb', '.bbbbbbbb.', '..bbbbbb..', 'cccccccccc', '..........'] }, // sailing boat
  { size: 10, rows: ['...aaaa...', '..aaaaaa..', '.aabaaaba.', '.aaaaaaaa.', '.abaaaaaa.', '..aaaaba..', '...aaaa...', '....cc....', '....cc....', '..cccccc..'] }, // apple tree
  { size: 10, rows: ['.a......a.', '.aa....aa.', '.aaaaaaaa.', '.abbaabba.', '.aaaaaaaa.', '.aaacc.aa.', '..aaaaaa..', '...aaaa...', '..........', '..........'] }, // cat face
  { size: 10, rows: ['..........', '....aa....', '...aaaa...', '..aabbaa..', '.aabbbbaa.', '..aabbaa..', '...aaaa...', '....cc....', '...cccc...', '..........'] }, // gem on a stand
  { size: 10, rows: ['...aaaa...', '..abaaaa..', '.aaaaabaa.', 'aabaaaaaaa', 'aaaaaaaaaa', '...cccc...', '...cccc...', '...cccc...', '..........', '..........'] }, // mushroom
];
