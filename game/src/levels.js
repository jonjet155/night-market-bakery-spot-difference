// levels.js — the twelve market stalls and every hidden difference.
// Panel coordinates are 604 x 560. The left panel draws the base scene;
// the right panel draws the same scene with each difference applied.

function diff(kind, x, y, r, label) {
  return { kind, x, y, r, label };
}

// Anchor points shared by the scene painter and the click tester.
export const ANCHORS = {
  awning: [302, 164], sign: [216, 247], price: [80, 405], cat: [482, 516],
  bulb: [238, 113], moon: [528, 60], bunting: [392, 128], jar: [522, 300],
  goodsMissing: [274, 378], goodsColor: [336, 300], basket: [88, 522],
  chair: [352, 520], smoke: [102, 30], teapot: [172, 456], rug: [262, 534],
  star: [428, 52], window: [115, 137], flower: [552, 424],
  counterMissing: [398, 456], shelfMissing: [150, 300],
  // Twin Hunt spots: one odd item in a row of identical twins.
  twinTop: [398, 302], twinBottom: [212, 380],
};

function d(kind, r, label) {
  const [x, y] = ANCHORS[kind];
  return diff(kind, x, y, r, label);
}

export const LEVELS = [
  {
    id: 1, name: 'The Bakery', sign: 'BAKERY', goods: 'bread', price: 12,
    seconds: 180, goldSeconds: 70, darkness: 0,
    palette: { awningA: '#e4572e', awningB: '#fff3d6', wall: '#ffe8c2', accent: '#0f766e', sign: '#7c2d12' },
    differences: [
      d('awning', 66, 'awning colour'), d('moon', 40, 'the moon'),
      d('cat', 66, 'the cat moved'), d('price', 46, 'chalk price'),
      d('goodsMissing', 38, 'a loaf is gone'), d('bulb', 34, 'one bulb is dark'),
      d('basket', 42, 'the basket is empty'),
    ],
  },
  {
    id: 2, name: 'Coffee Stall', sign: 'COFFEE', goods: 'coffee', price: 8,
    seconds: 170, goldSeconds: 45, darkness: 0.05,
    palette: { awningA: '#0f766e', awningB: '#fef9c3', wall: '#fde68a', accent: '#b45309', sign: '#134e4a' },
    differences: [
      d('teapot', 38, 'teapot colour'), d('sign', 42, 'sign icon'),
      d('jar', 38, 'jar contents'), d('bunting', 36, 'a flag is gone'),
      d('chair', 44, 'the stool moved'),
    ],
  },
  {
    id: 3, name: 'Fruit Stand', sign: 'FRUIT', goods: 'fruit', price: 15,
    seconds: 170, goldSeconds: 45, darkness: 0.08,
    palette: { awningA: '#16a34a', awningB: '#fff7ed', wall: '#fef3c7', accent: '#dc2626', sign: '#14532d' },
    differences: [
      d('goodsColor', 38, 'fruit colour'), d('flower', 36, 'the flower'),
      d('smoke', 40, 'chimney smoke'), d('rug', 46, 'rug stripe'),
      d('window', 34, 'a lit window'),
    ],
  },
  {
    id: 4, name: 'Satay Grill', sign: 'SATAY', goods: 'satay', price: 20,
    seconds: 175, goldSeconds: 55, darkness: 0.12, mode: 'twin-hunt', tag: 'TWIN HUNT',
    palette: { awningA: '#b91c1c', awningB: '#ffedd5', wall: '#ffedd5', accent: '#ea580c', sign: '#7f1d1d' },
    differences: [
      d('smoke', 38, 'grill smoke'), d('price', 44, 'chalk price'),
      d('cat', 62, 'the cat moved'), d('counterMissing', 38, 'skewers gone'),
      d('twinTop', 34, 'one green skewer among its twins'),
      d('twinBottom', 34, 'one green skewer among its twins'),
    ],
  },
  {
    id: 5, name: 'Toy Shop', sign: 'TOYS', goods: 'toy', price: 25,
    seconds: 175, goldSeconds: 55, darkness: 0.15,
    palette: { awningA: '#7c3aed', awningB: '#fdf4ff', wall: '#fae8ff', accent: '#db2777', sign: '#4c1d95' },
    differences: [
      d('sign', 40, 'sign icon'), d('shelfMissing', 36, 'a toy is gone'),
      d('star', 32, 'a bright star'), d('teapot', 36, 'pot colour'),
      d('chair', 42, 'the stool moved'), d('jar', 36, 'jar contents'),
    ],
  },
  {
    id: 6, name: 'Flower Stall', sign: 'FLOWERS', goods: 'flower', price: 18,
    seconds: 180, goldSeconds: 55, darkness: 0.18,
    palette: { awningA: '#db2777', awningB: '#fff1f2', wall: '#ffe4e6', accent: '#059669', sign: '#831843' },
    differences: [
      d('flower', 34, 'the vase flower'), d('awning', 60, 'awning colour'),
      d('goodsMissing', 36, 'a bouquet is gone'), d('moon', 36, 'the moon'),
      d('price', 42, 'chalk price'), d('rug', 42, 'rug stripe'),
    ],
  },
  {
    id: 7, name: 'Noodle Bar', sign: 'NOODLES', goods: 'noodle', price: 14,
    seconds: 180, goldSeconds: 52, darkness: 0.22,
    palette: { awningA: '#d97706', awningB: '#fffbeb', wall: '#fef3c7', accent: '#b91c1c', sign: '#78350f' },
    differences: [
      d('teapot', 34, 'teapot colour'), d('window', 32, 'a lit window'),
      d('goodsColor', 34, 'bowl colour'), d('bunting', 32, 'a flag is gone'),
      d('cat', 58, 'the cat moved'), d('counterMissing', 34, 'a bowl is gone'),
    ],
  },
  {
    id: 8, name: 'Candy Shop', sign: 'CANDY', goods: 'candy', price: 6,
    seconds: 185, goldSeconds: 52, darkness: 0.26, mode: 'twin-hunt', tag: 'TWIN HUNT',
    palette: { awningA: '#0891b2', awningB: '#ecfeff', wall: '#cffafe', accent: '#e11d48', sign: '#164e63' },
    differences: [
      d('jar', 34, 'jar contents'), d('star', 30, 'a bright star'),
      d('sign', 38, 'sign icon'), d('bulb', 30, 'one bulb is dark'),
      d('twinTop', 34, 'one blue candy jar among its twins'),
      d('twinBottom', 34, 'one blue candy jar among its twins'),
    ],
  },
  {
    id: 9, name: 'Book Stall', sign: 'BOOKS', goods: 'book', price: 30,
    seconds: 190, goldSeconds: 50, darkness: 0.3,
    palette: { awningA: '#1d4ed8', awningB: '#eff6ff', wall: '#dbeafe', accent: '#b45309', sign: '#1e3a8a' },
    differences: [
      d('price', 40, 'chalk price'), d('chair', 40, 'the stool moved'),
      d('goodsMissing', 34, 'a book is gone'), d('smoke', 36, 'chimney smoke'),
      d('flower', 32, 'the vase flower'), d('awning', 56, 'awning colour'),
    ],
  },
  {
    id: 10, name: 'Ice Cream Cart', sign: 'ICE CREAM', goods: 'icecream', price: 10,
    seconds: 195, goldSeconds: 50, darkness: 0.34,
    palette: { awningA: '#ec4899', awningB: '#ffffff', wall: '#fdf2f8', accent: '#0284c7', sign: '#9d174d' },
    differences: [
      d('goodsColor', 32, 'scoop colour'), d('moon', 34, 'the moon'),
      d('teapot', 32, 'pot colour'), d('rug', 40, 'rug stripe'),
      d('window', 30, 'a lit window'), d('counterMissing', 32, 'a cone is gone'),
    ],
  },
  {
    id: 11, name: 'Spice Market', sign: 'SPICES', goods: 'spice', price: 22,
    seconds: 200, goldSeconds: 48, darkness: 0.4,
    palette: { awningA: '#c2410c', awningB: '#fef3c7', wall: '#fde68a', accent: '#15803d', sign: '#7c2d12' },
    differences: [
      d('jar', 32, 'jar contents'), d('bunting', 30, 'a flag is gone'),
      d('price', 38, 'chalk price'), d('cat', 54, 'the cat moved'),
      d('bulb', 28, 'one bulb is dark'), d('shelfMissing', 32, 'a sack is gone'),
    ],
  },
  {
    id: 12, name: 'Midnight Bakery', sign: 'MIDNIGHT', goods: 'bread', price: 12,
    seconds: 210, goldSeconds: 56, darkness: 0.5, tag: 'FINALE · 7 TO FIND',
    palette: { awningA: '#3730a3', awningB: '#fef3c7', wall: '#f5deb8', accent: '#b45309', sign: '#1e1b4b' },
    differences: [
      d('sign', 36, 'sign icon'), d('star', 28, 'a bright star'),
      d('goodsColor', 30, 'loaf colour'), diff('flower', 84, 302, 30, 'the hanging flower'),
      diff('basket', 512, 522, 36, 'the basket is empty'), d('window', 28, 'a lit window'),
      d('chair', 38, 'the stool moved'),
    ],
  },
];

export function totalDifferences() {
  return LEVELS.reduce((sum, level) => sum + level.differences.length, 0);
}

export function levelById(id) {
  return LEVELS.find((level) => level.id === id) || LEVELS[0];
}
