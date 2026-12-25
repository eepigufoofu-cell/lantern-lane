import { LATER_LEVELS } from './later-levels';
import { MORE_LEVELS } from './more-levels';
import { DISH_SETS, FOODS, RECIPES } from './rules';
import type { FoodName, LevelId, RecipeId, Tile, TileType } from './types';

/**
 * # counter   C crate, filled to suit the round's menu   K chopping board
 * R grill     O stove     S steamer    A sink   B bowl rack   W serving window   X bin
 * N awning crank   L basket on a line   ~ gap   = puddle   P lantern tree   E counter with the fire extinguisher
 * . floor   1-4 starting places
 */
const FIRST = [
  '#CC##KK#CC###',
  '#...........#',
  '#...1...2...R',
  'B...........R',
  'A....#P#....#',
  '#...........X',
  '#...3...4...E',
  '#...........#',
  '#####WW######',
];
const FESTIVAL = [
  '#CC#KK#CCCC##',
  '#...........#',
  '#...1...2...R',
  'B...........O',
  'A....#P#....S',
  '#...........E',
  '#...3...4...X',
  '#...........#',
  '#####WW######',
];
/** The stoves stand in the open, and the crank for their awning is across the kitchen. */
const RAIN = [
  '#CCC#KK#CCC##',
  '#...........#',
  '#...1...2...B',
  '#..ROS......A',
  '#...........N',
  '#......P....X',
  'E...3...4...#',
  '#...........#',
  '######WW#####',
];
/** Ingredients and boards on one side, heat and serving on the other. The way round is long; the basket is quick. */
const BALCONY = [
  '#CCCKK#~RROS#',
  '#.....#~....#',
  'C..1..#~.2..B',
  'C.....#~....A',
  '#.....L~L...E',
  'C..3..#~.4..X',
  '#.....#~....#',
  '#...........#',
  '#######~#WW##',
];
const PARADE = [
  '#CCCC#KK#CC##',
  '#...........#',
  '#..##1.2##..B',
  'R..#.....#..A',
  'R.....P.....#',
  'O..#.....#..X',
  'S..##3.4##..#',
  'E...........#',
  '#####WW######',
];

export interface Level {
  name: string; map: string[]; dishes: number; about: string;
  /** Gaps look like water, and which floor colours to use. */
  water?: boolean; tone?: number;
  /** Bridges that slide along the water. Each starts at `from`, which is where its corner is on the way it slides. */
  bridges?: { along: 'x' | 'y'; x: number; y: number; w: number; h: number; from: number; to: number; speed?: number; stop?: number }[];
  /** Scales the time between orders and how long they wait, so below 1 is busier. */
  pace?: number;
  /** Bowls in the kitchen, if not the usual number. */
  bowls?: number;
}
/** In playing order. One star opens the next. */
export const LEVELS: Record<LevelId, Level> = {
  first: { name: 'Courtyard', map: FIRST, dishes: 3, about: 'Boards and grills' },
  festival: { name: 'Festival', map: FESTIVAL, dishes: 4, about: 'Soup and steam' },
  rain: { name: 'Rain Awning', map: RAIN, dishes: 4, about: 'Crank out the awning' },
  balcony: { name: 'Balcony Line', map: BALCONY, dishes: 4, about: 'Send food by basket' },
  parade: { name: 'Lantern Parade', map: PARADE, dishes: 5, about: 'Tight corners' },
  dock: {
    name: 'Boat Dock', dishes: 4, about: 'Walk between the pools', water: true, tone: 1,
    map: [
      '#CCC#KK#CCC##',
      '#...........#',
      'R..1.....2..B',
      'O..~~~.~~~..A',
      'S..~~~.~~~..#',
      'E..~~~.~~~..X',
      '#..3.....4..#',
      '#...........#',
      '#####WW######',
    ],
  },
  puddle: {
    name: 'Puddle Alley', dishes: 4, about: 'Puddles slow you, so dash', tone: 2,
    map: [
      '#CCCKK#CCCC##',
      '#...........#',
      '#..1.==..2..R',
      'B...====....O',
      'A...====....S',
      '#..3.==..4..#',
      'X...........E',
      '#...........#',
      '######WW#####',
    ],
  },
  twin: {
    name: 'Twin Counters', dishes: 4, about: 'Two long counters in the way', tone: 3,
    map: [
      '#CCCC#KK#CC##',
      '#...........#',
      'B..1.....2..R',
      'A..#######..O',
      '#...........S',
      '#..#######..#',
      'X..3.....4..E',
      '#...........#',
      '#####WW######',
    ],
  },
  bridge: {
    name: 'Stone Bridge', dishes: 4, about: 'Two bridges over the river', water: true,
    map: [
      '#CCCC#~#KK###',
      '#.....~.....R',
      'C..1.....2..O',
      'C.....~.....S',
      '#.....~.....E',
      'B.....~.....#',
      'A..3.....4..X',
      '#.....~.....#',
      '####WW~######',
    ],
  },
  cross: {
    name: 'Crossroads', dishes: 4, about: 'Everyone meets in the middle', tone: 4,
    map: [
      '####CCCCC####',
      '####.....####',
      '#KK#.1.2.#RR#',
      '#...........O',
      'B....#P#....S',
      'A...........#',
      '#X##.3.4.##E#',
      '####.....####',
      '#####WW######',
    ],
  },
  ring: {
    name: 'Lantern Ring', dishes: 4, about: 'A room inside a corridor', tone: 1,
    map: [
      '#CCCC#CCC#KK#',
      '#...........R',
      '#.####.####.R',
      'B.#.......#.O',
      'A.#.1.P.2.#.S',
      '#...3...4...E',
      'X.#########.#',
      '#...........#',
      '#####WW######',
    ],
  },
  rooftop: {
    name: 'Rooftop Line', dishes: 4, about: 'A basket from roof to roof', tone: 3,
    map: [
      '#CCCCKK#CCC##',
      '#...1...2...#',
      '#...........E',
      '####L#####..#',
      '#~~~~~~~~~..#',
      '#BA#L#ROSR..#',
      '#...3...4...X',
      '#...........#',
      '#####WW######',
    ],
  },
  storm: {
    name: 'Storm Square', dishes: 4, about: 'Rain above, puddles below', tone: 2,
    map: [
      '#CCC#KK#CCC##',
      '#...........#',
      'B..1.==..2..#',
      'A...ROS.....N',
      '#...==.=....E',
      '#..=....=...X',
      '#..3.==..4..#',
      '#...........#',
      '######WW#####',
    ],
  },
  teahouse: {
    name: 'Tea House', dishes: 4, about: 'All the work is in the centre', tone: 4,
    map: [
      '#CCCC#CCCC###',
      '#...........#',
      '#..1.....2..#',
      'X..#KK#RR#..E',
      '#..#BA#OS#..#',
      '#...........#',
      '#..3.....4..#',
      '#...........#',
      '#####WW######',
    ],
  },
  rush: {
    name: 'Rush Hour', dishes: 4, about: 'Orders come faster', tone: 1, pace: 0.75,
    map: [
      '#CCCC#KKK#CC#',
      '#...........R',
      'B..1.....2..R',
      'A...........O',
      '#....#P#....S',
      'X...........E',
      '#..3.....4..#',
      '#...........#',
      '####WWWW#####',
    ],
  },
  pier: {
    name: 'Long Pier', dishes: 4, about: 'A long walk around the water', water: true, tone: 3,
    map: [
      '#CCC#CCC#KK##',
      '#.1...2...3.R',
      '#...........O',
      '#~~~~~~~~~..S',
      '#~~~~~~~~~..E',
      'B...........#',
      'A.....4.....X',
      '#...........#',
      '###WW########',
    ],
  },
  zigzag: {
    name: 'Zigzag Steps', dishes: 4, about: 'Two walls to weave around', tone: 4,
    map: [
      '#CCCC##KK#CC#',
      '#..1..#..2..R',
      '#.....#.....O',
      'B..#.....#..S',
      'A..#..P..#..#',
      '#..#.....#..E',
      'X.....#.....#',
      '#..3..#..4..#',
      '###WW########',
    ],
  },
  crockery: {
    name: 'Last Two Bowls', dishes: 4, about: 'Only 2 bowls, so keep washing', tone: 2, bowls: 2,
    map: [
      '#CCC#KK##CCC#',
      'R...........#',
      'R..1..#..2..B',
      'O.....#.....A',
      'S..#.....#..#',
      'E.....#.....X',
      '#..3..#..4..#',
      '#...........#',
      '######WW#####',
    ],
  },
  island: {
    name: 'Island Stall', dishes: 4, about: 'Cook on the island', water: true, tone: 4,
    map: [
      '#CCC#KK#CCC##',
      '#...........#',
      '#.~~~...~~~.B',
      '#.~..1.2..~.A',
      'X....ROSR...#',
      '#.~..3.4..~.E',
      '#.~~~...~~~.#',
      '#...........#',
      '#####WW######',
    ],
  },
  canal: {
    name: 'Flooded Canal', dishes: 4, about: 'Wet crossings, dry banks', water: true, tone: 1,
    map: [
      '#CCCC~#KK#CC#',
      '#....~......R',
      'B.1..=..2...R',
      'A....~......O',
      '#....~~~=~~~#',
      'X....=......S',
      '#.3..~...4..E',
      '#....~......#',
      '##WW#~#######',
    ],
  },
  monsoon: {
    name: 'Monsoon Line', dishes: 4, about: 'Rain and a basket line', tone: 3,
    map: [
      '#SOR#~#KKCCC#',
      'N...#~#.....#',
      'B.1.#~#..2..C',
      'A...L~L.....C',
      'E...#~#.....#',
      'X.3.#~#..4..C',
      '#...#~#.....#',
      '#...........#',
      '#WW##~#######',
    ],
  },
  maze: {
    name: 'Maze Market', dishes: 4, about: 'Find the short way through', tone: 2,
    map: [
      '#CCCC#CCC#KK#',
      '#....#......R',
      '#.##.#.###..O',
      '#.1#...#.2..S',
      '#..#.#.#.##.B',
      '#....#......E',
      'X.##...##.#.A',
      '#.3..#...4..#',
      '###WW########',
    ],
  },
  twokitchens: {
    name: 'Two Kitchens', dishes: 5, about: 'One doorway joins two rooms', tone: 4,
    map: [
      '#CCCC##KK#CC#',
      '#.....#.....#',
      'K..1..#..2..R',
      'K...........R',
      '#.....#.....O',
      'B...........S',
      'A..3..#..4..E',
      '#.....#.....X',
      '####WW#WW####',
    ],
  },
  midnight: {
    name: 'Midnight Rush', dishes: 5, about: 'Fast orders and only 3 bowls', tone: 3, pace: 0.7, bowls: 3,
    map: [
      '#CCCCKKKCCC##',
      '#...........#',
      'R..1.....2..B',
      'R...##.##...A',
      'O.....P.....#',
      'S...##.##...X',
      'E..3.....4..#',
      '#...........#',
      '####WWWW#####',
    ],
  },
  grand: {
    name: 'Grand Festival', dishes: 5, about: 'Rain, puddles and a basket', water: true, tone: 1,
    map: [
      '#CCCKK#~RROS#',
      '#.....#~....N',
      'C..1..#~.2..B',
      'C..==.L~L...A',
      '#..==.#~.=..#',
      'C..3..#~.4..E',
      '#...........X',
      '#....==.....#',
      '#######~#WW##',
    ],
  },
};
[...MORE_LEVELS, ...LATER_LEVELS].forEach((l, i) => { LEVELS[`stage${i + 26}`] = l; });
export const LEVEL_ORDER = Object.keys(LEVELS);
export const nextLevel = (id: LevelId): LevelId | undefined => LEVEL_ORDER[LEVEL_ORDER.indexOf(id) + 1];

const KEY: Record<string, TileType> = {
  '#': 'counter', '.': 'floor', C: 'crate', K: 'board', R: 'grill', O: 'stove', S: 'steamer', A: 'sink', B: 'rack',
  E: 'counter', '=': 'floor', W: 'window', X: 'bin', N: 'crank', L: 'basket', '~': 'gap', P: 'tree',
};
const CRATE_ORDER = Object.keys(FOODS) as FoodName[];
const cratesFor = (menu: RecipeId[]) => CRATE_ORDER.filter(f => menu.some(r => RECIPES[r].crates.includes(f)));

/** The set of dishes a stage draws from: a new one every 25 stages. */
export const dishSet = (id: LevelId) => Math.min(DISH_SETS.length - 1, Math.floor(Math.max(0, LEVEL_ORDER.indexOf(id)) / 25));
/** Every dish of its set that a stage's stations can cook. */
export function possible(id: LevelId): RecipeId[] {
  const has = new Set([...LEVELS[id].map.join('')].map(c => KEY[c]));
  return (Object.keys(RECIPES) as RecipeId[]).filter(r => RECIPES[r].set === dishSet(id) && RECIPES[r].uses.every(u => has.has(u)));
}
/** Draws a menu for one round, never needing more ingredients than there are crates. */
export function drawMenu(id: LevelId, random: () => number): RecipeId[] {
  const slots = [...LEVELS[id].map.join('')].filter(c => c === 'C').length, left = possible(id), menu: RecipeId[] = [];
  while (menu.length < LEVELS[id].dishes && left.length) {
    const [next] = left.splice(Math.floor(random() * left.length), 1);
    if (cratesFor([...menu, next]).length <= slots) menu.push(next);
  }
  return menu;
}

export function parseLevel(map: string[], menu: RecipeId[]) {
  const cols = map[0].length;
  const tiles: Tile[] = [];
  const starts: { x: number; y: number }[] = [];
  const crates = cratesFor(menu);
  map.forEach((line, row) => {
    if (line.length !== cols) throw new Error(`Row ${row} is ${line.length} wide, expected ${cols}`);
    [...line].forEach((ch, col) => {
      const start = '1234'.indexOf(ch);
      if (start >= 0) starts[start] = { x: col + 0.5, y: row + 0.5 };
      let type = start >= 0 ? 'floor' : KEY[ch];
      if (!type) throw new Error(`Unknown tile "${ch}"`);
      const food = type === 'crate' ? crates.shift() : undefined;
      // A crate with nothing to hold is just a counter.
      if (type === 'crate' && !food) type = 'counter';
      tiles.push({ type, food, col, row, item: ch === 'E' ? { kind: 'extinguisher' } : null, progress: 0, flare: false, ...(ch === '=' && { wet: true }) });
    });
  });
  return { cols, rows: map.length, tiles, starts };
}
