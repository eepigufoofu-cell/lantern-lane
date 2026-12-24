import type { Level } from './levels';

/**
 * Stages 26 to 100, in playing order. Row by row maps, with the letters explained in levels.ts.
 * Each was drawn up by a script from a hand-made floor plan, and kept because a test cook could win it. Stages with `bridges` came later, in place of ones too narrow for four cooks.
 */
export const MORE_LEVELS: Level[] = [
  // 26
  {
    name: 'Comb Alley', dishes: 4, about: 'Short walls from both sides', tone: 0,
    map: [
      '##CC#KK##CCC#',
      'E...#...#...B',
      'X..1#...#2..A',
      '#...#...#...S',
      'C...........O',
      'C.#...#...#.R',
      '#.#3..#..4#.R',
      '#.#...#...#.#',
      '###WW########',
    ],
  },
  // 27
  {
    name: 'Splash Plaza', dishes: 4, about: 'Puddles everywhere', tone: 2,
    map: [
      '#CCCKKSRORCC#',
      'B...........#',
      'A.=1=.=.=2=.#',
      '#...........#',
      'C.=.=.P.=.=.#',
      'C...........#',
      '#.=3=.=.=4=.E',
      '#...........#',
      '#WW#X########',
    ],
  },
  // 28
  {
    name: 'Horseshoe Bend', dishes: 4, about: 'Go around the big bend', tone: 4,
    map: [
      '#CCKKSORRCCC#',
      '#..1.....2..C',
      '#..#######..C',
      '#..#.....#..#',
      '#..#.....#..#',
      '#..#.....#..B',
      '#..3.....4..A',
      '#...........E',
      '##WW####X####',
    ],
  },
  // 29
  {
    name: 'Moon Plaza', dishes: 4, about: 'Round the lantern tree', tone: 1,
    map: [
      '#OSRRCCKKCCC#',
      '#.=1.....2=.X',
      '#..##...##..#',
      '#..#.....#..B',
      '#.....P.....A',
      '#..#.....#..#',
      'C.3##...##4.E',
      'C.=.......=.#',
      '########WW###',
    ],
  },
  // 30
  {
    name: 'Bending Brook', dishes: 4, about: 'Follow the bends of the river', water: true, tone: 3, pace: 0.85,
    map: [
      '#KK##CCC#CC##',
      'B...~.......X',
      'A..1~....2..#',
      'S...........#',
      'R...~~~~~...#',
      'R...........#',
      'O..3....~4..C',
      '#.......~...C',
      '#####E####WW#',
    ],
  },
  // 31
  {
    name: 'Attic Kitchen', dishes: 4, about: 'A basket between two floors, in the rain', tone: 0,
    map: [
      '#CCC#CCKK#CC#',
      '#...........B',
      '#..1.....2..A',
      '#####L####..N',
      '#~~~~~~~~~..R',
      '#####L####..R',
      '#..3.....4..S',
      '#...........O',
      '###E#X####WW#',
    ],
  },
  // 32
  {
    name: 'Orchard Supper', dishes: 4, about: 'Cooking among the trees', tone: 2,
    map: [
      '#CCKK#SORRCC#',
      '#..1.....2..#',
      'B..P..P..P..#',
      'A...........#',
      '#...........X',
      'C..P..P..P..#',
      'C..3.....4..#',
      'C...........E',
      '######WW#####',
    ],
  },
  // 33
  {
    name: 'Slanted Street', dishes: 4, about: 'Counters on the slant', tone: 4,
    map: [
      '#CCCKKCCBACC#',
      'X..1........#',
      'O.##.....2..#',
      'R...##......#',
      'R.....##....#',
      'S.......##..#',
      'E..3.....4#.#',
      '#...........#',
      '###WW########',
    ],
  },
  // 34
  {
    name: 'Dripping Eaves', dishes: 4, about: 'Two wet lanes to dash over', tone: 1,
    map: [
      '#CCCCCKKCC###',
      '#...=...=...B',
      '#..1=...=2..A',
      '#...=...=...O',
      '#...=...=...S',
      '#...=...=...R',
      '#..3=...=4..R',
      '#...=...=...#',
      '####WWX##E###',
    ],
  },
  // 35
  {
    name: 'Copper Quarter', dishes: 4, about: 'Heat split between two tables', tone: 3,
    map: [
      '#CCKK#CC#CCC#',
      'B..1.....2..#',
      'A..SR...RO..#',
      '#..##...##..#',
      '#...........X',
      '#..##...##..#',
      '#.3##...##4.#',
      '#...........#',
      '#####WWE#####',
    ],
  },
  // 36
  {
    name: 'Spice River', dishes: 4, about: 'Two bridges slide apart and together', tone: 0, water: true, pace: 0.85,
    bridges: [{ along: 'x', x: 1, y: 4, w: 2, h: 2, from: 1, to: 4 }, { along: 'x', x: 10, y: 4, w: 2, h: 2, from: 10, to: 7 }],
    map: [
      '#CC##KK#CCC##',
      '#...........C',
      '#.1.......2.C',
      '#...........#',
      '~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~',
      '#.3.......4.#',
      'E...........#',
      '#WWBAROSR##X#',
    ],
  },
  // 37
  {
    name: 'Twin Streams', dishes: 4, about: 'Two streams to cross', water: true, tone: 2,
    map: [
      '#CC#CCCCC####',
      '#..~.....~..#',
      '#.1~....2~..#',
      'K...........R',
      'K..~.....~..R',
      'B..~.....~..O',
      'A..3.....4..S',
      'X..~.....~..#',
      '#E###WW######',
    ],
  },
  // 38
  {
    name: 'Clothesline', dishes: 4, about: 'A basket over the gap', tone: 4,
    map: [
      '#CCC####CCKK#',
      '#....#~#....B',
      'C..1.#~#.2..A',
      'C....L~L....X',
      'E....#~#....O',
      '#....#~#....R',
      '#..3.....4..R',
      '#....#~#....S',
      '##########WW#',
    ],
  },
  // 39
  {
    name: 'Drifting Bridge', dishes: 4, about: 'One wide bridge drifts along the river, in the rain', tone: 1, water: true,
    bridges: [{ along: 'y', x: 5, y: 1, w: 3, h: 3, from: 1, to: 5 }],
    map: [
      '#BANE~~~CCCC#',
      '#....~~~....#',
      '#.1..~~~..2.C',
      'R....~~~....C',
      'O....~~~....C',
      'S....~~~....K',
      'R.3..~~~..4.K',
      'X....~~~....#',
      '###WW~~~#####',
    ],
  },
  // 40
  {
    name: 'Ladder Court', dishes: 4, about: 'One long bar across the middle', tone: 3,
    map: [
      '#RSORCCCKKCC#',
      '#..1.....2..#',
      '#..#.....#..B',
      '#..#.....#..A',
      'C..#######..#',
      'C..#.....#..#',
      'X.3#....4#..#',
      'E...........#',
      '#########WW##',
    ],
  },
  // 41
  {
    name: 'Willow Stream', dishes: 4, about: 'Two crossings over one stream', water: true, tone: 0,
    map: [
      '##ORRSKKBACC#',
      'C...........#',
      'C..1.....2..#',
      '#~~.~~~~~.~~#',
      'C...........#',
      'C...........#',
      'C..3..#..4..#',
      'X...........#',
      '####E#####WW#',
    ],
  },
  // 42
  {
    name: 'Cook\'s Table', dishes: 4, about: 'The heat is in the middle', tone: 2, pace: 0.85,
    map: [
      '#CCCCKKCCC###',
      '#...........#',
      'B..1.....2..#',
      'A...RORS#...#',
      '#...#####...#',
      '#...........#',
      '#..3.....4..#',
      '#...........E',
      '####WW#X#####',
    ],
  },
  // 43
  {
    name: 'Stepping Stones', dishes: 4, about: 'Wet stones over the water', water: true, tone: 4,
    map: [
      '#SRORCCC#KK##',
      'C...........B',
      'C..1.....2..A',
      '#~~=~~~~~=~~#',
      '#~~=~~~~~=~~#',
      '#...........C',
      'X..3.....4..C',
      '#...........#',
      '#E#WW########',
    ],
  },
  // 44
  {
    name: 'Lotus Lagoon', dishes: 4, about: 'Paths between four ponds', water: true, tone: 1,
    map: [
      '##RRSOCCCKK##',
      'X..1.....2..#',
      'C.~~~~.~~~~.#',
      'C.~~~~.~~~~.E',
      'C...........#',
      'C.~~~~.~~~~.B',
      '#.~~~~.~~~~.A',
      '#..3.....4..#',
      '#####WW######',
    ],
  },
  // 45
  {
    name: 'Washing Day', dishes: 4, about: 'Wet paths between dry corners', tone: 3,
    map: [
      '###CCCKKCCCC#',
      'E..1.===.2..#',
      'R.##.===.##.X',
      'R.##.===.##.#',
      'S===========#',
      'O.##.===.##.#',
      'B.##3===4##.#',
      'A....===....#',
      '####WW#######',
    ],
  },
  // 46
  {
    name: 'Three Rooms', dishes: 4, about: 'Three rooms with narrow doors', tone: 0,
    map: [
      '#KK##CC##CCC#',
      'B...#...#...#',
      'A..1#...#2..C',
      'E...........C',
      'S...#...#...#',
      'R...#...#...#',
      'R..3....#4..#',
      'O...#.......#',
      '##X##WW######',
    ],
  },
  // 47
  {
    name: 'Lantern Posts', dishes: 4, about: 'Weave between the posts, in the rain', tone: 2,
    map: [
      '##KKCC#CCCCC#',
      'N..1.....2..#',
      'S..#..#..#..#',
      'R...........#',
      'R.....#.....X',
      'O..3.....4..#',
      'B..#..#..#..#',
      'A...........#',
      '##WW####E####',
    ],
  },
  // 48
  {
    name: 'Frog Ponds', dishes: 4, about: 'Hop between little ponds', water: true, tone: 4, pace: 0.85,
    map: [
      '#CCRROSCCKK##',
      'C..1.....2..#',
      'C..~..~..~..B',
      'C...........A',
      '#.~..~.~..~.X',
      '#..3.....4..#',
      '#..~..~..~..#',
      '#...........E',
      '##WW#########',
    ],
  },
  // 49
  {
    name: 'Canal Basket', dishes: 4, about: 'One bridge and a basket', water: true, tone: 1,
    map: [
      '##RROS#CCCKK#',
      'C.....~.....#',
      'C..1..~..2..#',
      '#....L~L....E',
      'B.....~.....#',
      'A...........#',
      'C..3..~..4..#',
      'C.....~.....#',
      '###WW##X#####',
    ],
  },
  // 50
  {
    name: 'Diamond Lake', dishes: 4, about: 'A lake cut in two', water: true, tone: 3,
    map: [
      '##KKCC##CCC##',
      'B.....~.....#',
      'A..1.~~~.2..#',
      'S...~~~~~...#',
      'O...........E',
      'R...~~~~~...#',
      'R..3.~~~.4..C',
      '#.....~.....C',
      '###WW###X####',
    ],
  },
  // 51
  {
    name: 'Reed Bank', dishes: 5, about: 'Two crossings over one stream', water: true, tone: 1, pace: 0.95,
    map: [
      '#SRROCCKKCCC#',
      '#...........#',
      '#..1.....2..#',
      '#~~.~~~~~.~~#',
      'C...........#',
      'C...........E',
      'B..3..#..4..#',
      'A...........#',
      '####WW#####X#',
    ],
  },
  // 52
  {
    name: 'Reed River', dishes: 5, about: 'One bridge drifts along the river', tone: 3, water: true, pace: 0.85,
    bridges: [{ along: 'y', x: 4, y: 6, w: 2, h: 2, from: 6, to: 1, speed: 1.2 }],
    map: [
      '#CC#~~OSRR###',
      'C...~~......#',
      'C.1.~~....2.#',
      '#...~~......E',
      '#...~~..#...#',
      'C...~~......X',
      'C.3.~~....4.#',
      'C...~~......#',
      '#KK#~~#BAWW##',
    ],
  },
  // 53
  {
    name: 'Ferry Crossing', dishes: 5, about: 'Two streams to cross, in the rain', water: true, tone: 0, pace: 0.9,
    map: [
      '#BA##RROS#KK#',
      '#..~.....~..#',
      'E..1.....2..C',
      '#..~.....~..C',
      'X..~.....~..C',
      'N..3.....4..#',
      'C..~.....~..C',
      'C..~.....~..C',
      '#####WW######',
    ],
  },
  // 54
  {
    name: 'Potter\'s Yard', dishes: 5, about: 'Heat split between two tables, 3 bowls and fast orders', tone: 2, pace: 0.8, bowls: 3,
    map: [
      '#CCBACCC#CC##',
      'K..1.....2..#',
      'K..OS...RR..#',
      '#..##...##..#',
      '#...........#',
      '#..##...##..#',
      '#.3##...##4.#',
      'X...........#',
      '####WW##E####',
    ],
  },
  // 55
  {
    name: 'Kite String', dishes: 5, about: 'Counters on the slant', tone: 4, pace: 0.95,
    map: [
      '#CCCCKKCCCBA#',
      '#........2..#',
      '#..1.....##.#',
      'R......##...#',
      'R....##.....#',
      'O..##.......#',
      'S.#3.....4..#',
      '#...........#',
      '#WWE######X##',
    ],
  },
  // 56
  {
    name: 'Terrace Stalls', dishes: 5, about: 'A basket between two floors', tone: 1, pace: 0.85,
    map: [
      '##KKCCCCCCC##',
      '#...........#',
      'R..1.....2..#',
      'O..####L#####',
      'R..~~~~~~~~~#',
      'S..####L#####',
      'B..3.....4..X',
      'A...........#',
      '#WW##E#######',
    ],
  },
  // 57
  {
    name: 'Fortune Square', dishes: 5, about: 'Round the lantern tree', tone: 3, pace: 0.9,
    map: [
      '#CCKKCCBACCC#',
      '#.=1.....2=.#',
      'R..##...##..#',
      'O..#.....#..#',
      'S.....P.....#',
      'R..#.....#..#',
      '#.3##...##4.#',
      'X.=.......=.#',
      '##EWW########',
    ],
  },
  // 58
  {
    name: 'Raindrop Square', dishes: 5, about: 'Puddles everywhere, in the rain, fast orders', tone: 0, pace: 0.8,
    map: [
      '##BACCSORRKK#',
      'X...........#',
      'C.=1=.=.=2=.#',
      'C...........#',
      'E.=.=.P.=.=.#',
      'C...........N',
      'C.=3=.=.=4=.#',
      'C...........#',
      '#########WW##',
    ],
  },
  // 59
  {
    name: 'Star Pool', dishes: 5, about: 'A lake cut in two', water: true, tone: 2, pace: 0.95,
    map: [
      '##ORSR#KKCCC#',
      '#.....~.....#',
      'C..1.~~~.2..E',
      'C...~~~~~...#',
      'B...........#',
      'A...~~~~~...#',
      'C..3.~~~.4..#',
      'C.....~.....#',
      '##X#WW#######',
    ],
  },
  // 60
  {
    name: 'Koi Garden', dishes: 5, about: 'Hop between little ponds', water: true, tone: 4, pace: 0.85,
    map: [
      '##BACCSRORKK#',
      '#..1.....2..#',
      'X..~..~..~..#',
      '#...........#',
      'C.~..~.~..~.#',
      'C..3.....4..#',
      'C..~..~..~..C',
      '#...........C',
      '#####WW##E###',
    ],
  },
  // 61
  {
    name: 'Paper Walls', dishes: 5, about: 'Three rooms with narrow doors, 3 bowls', tone: 1, pace: 0.9, bowls: 3,
    map: [
      '##CCRROS#CCC#',
      '#.......#...E',
      'K..1#....2..#',
      'K...#...#...#',
      'C...#...#...#',
      'C...........#',
      'B..3#...#4..#',
      'A...#...#...#',
      '#########WWX#',
    ],
  },
  // 62
  {
    name: 'Four Ponds', dishes: 5, about: 'Paths between four ponds, fast orders', water: true, tone: 3, pace: 0.8,
    map: [
      '#CCKK#CCCCC##',
      'R..1.....2..#',
      'O.~~~~.~~~~.#',
      'S.~~~~.~~~~.#',
      'R...........X',
      'E.~~~~.~~~~.#',
      'B.~~~~.~~~~.#',
      'A..3.....4..#',
      '####WW#######',
    ],
  },
  // 63
  {
    name: 'Open Hearth', dishes: 5, about: 'The heat is in the middle, in the rain', tone: 0, pace: 0.95,
    map: [
      '###CCCKKCCCC#',
      'E...........#',
      '#..1.....2..B',
      '#...RROS#...A',
      '#...#####...#',
      '#...........#',
      '#..3.....4..#',
      'N...........#',
      '#X#######WW##',
    ],
  },
  // 64
  {
    name: 'Weaver\'s Loom', dishes: 5, about: 'One long bar across the middle', tone: 2, pace: 0.85,
    map: [
      '#CCBACCKKCCC#',
      'O..1.....2..#',
      'R..#.....#..#',
      'R..#.....#..#',
      'S..#######..#',
      '#..#.....#..#',
      '#.3#....4#..#',
      'E...........#',
      '#####WWX#####',
    ],
  },
  // 65
  {
    name: 'Window to Window', dishes: 5, about: 'A basket over the gap', tone: 4, pace: 0.9,
    map: [
      '#CCKK####CCC#',
      'B....#~#....#',
      'A..1.....2..#',
      'E....#~#....#',
      'R....#~#....#',
      'R....L~L....C',
      'O..3.#~#.4..C',
      'S....#~#....#',
      '#WW########X#',
    ],
  },
  // 66
  {
    name: 'Side by Side', dishes: 5, about: 'Two bridges slide in step, fast orders', tone: 1, water: true, pace: 0.8,
    bridges: [{ along: 'x', x: 1, y: 3, w: 2, h: 2, from: 1, to: 4 }, { along: 'x', x: 7, y: 3, w: 2, h: 2, from: 7, to: 10 }],
    map: [
      '##KK#XCCCCC##',
      '#...........C',
      '#.1.......2.C',
      '~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~',
      '#...........#',
      'B.3.......4.#',
      'A...........#',
      '##E#RSOR##WW#',
    ],
  },
  // 67
  {
    name: 'Wet Awnings', dishes: 5, about: 'Two wet lanes to dash over', tone: 3, pace: 0.95,
    map: [
      '#KKBARSORCCC#',
      '#...=...=...#',
      '#..1=...=2..C',
      '#...=...=...C',
      '#...=...=...C',
      '#...=...=...C',
      '#..3=...=4..X',
      '#...=...=...#',
      '####E#WW#####',
    ],
  },
  // 68
  {
    name: 'Plum Grove', dishes: 5, about: 'Cooking among the trees, in the rain, 3 bowls', tone: 0, pace: 0.85, bowls: 3,
    map: [
      '##KKCCCCC#CC#',
      'N..1.....2..#',
      'R..P..P..P..B',
      'S...........A',
      'O...........#',
      'R..P..P..P..#',
      'E..3.....4..#',
      '#...........#',
      '####X###WW###',
    ],
  },
  // 69
  {
    name: 'Eel River', dishes: 5, about: 'Follow the bends of the river', water: true, tone: 2, pace: 0.9,
    map: [
      '##CC#CCCCC###',
      '#...~.......B',
      '#..1~....2..A',
      'K...........O',
      'K...~~~~~...R',
      '#...........S',
      '#..3....~4..R',
      '#.......~...E',
      '####WWX######',
    ],
  },
  // 70
  {
    name: 'Quiet Courtyard', dishes: 5, about: 'Go around the big bend, fast orders', tone: 4, pace: 0.8,
    map: [
      '##OSRRBACCKK#',
      '#..1.....2..C',
      '#..#######..C',
      '#..#.....#..C',
      '#..#.....#..#',
      '#..#.....#..X',
      '#..3.....4..C',
      '#...........C',
      '##E######WW##',
    ],
  },
  // 71
  {
    name: 'Broom Row', dishes: 5, about: 'Short walls from both sides', tone: 1, pace: 0.95,
    map: [
      '#CCC#CC##CC##',
      '#...#...#...O',
      'K..1#...#2..R',
      'K...#...#...S',
      'B...........R',
      'A.#...#...#.#',
      '#.#3..#..4#.X',
      'E.#...#...#.#',
      '####WW#######',
    ],
  },
  // 72
  {
    name: 'Riverboat Relay', dishes: 5, about: 'One bridge and a basket', water: true, tone: 3, pace: 0.85,
    map: [
      '#RSRO##CCKK##',
      '#.....~.....C',
      'X..1..~..2..C',
      'C...........#',
      'C.....~.....E',
      'C....L~L....#',
      'B..3..~..4..#',
      'A.....~.....#',
      '####WW#######',
    ],
  },
  // 73
  {
    name: 'Drum Pillars', dishes: 5, about: 'Weave between the posts, in the rain', tone: 0, pace: 0.9,
    map: [
      '#CCCKKCCROSR#',
      '#..1.....2..#',
      '#..#..#..#..#',
      '#...........X',
      '#.....#.....C',
      '#..3.....4..C',
      'N..#..#..#..B',
      '#...........A',
      '###EWW#######',
    ],
  },
  // 74
  {
    name: 'Overflow Court', dishes: 5, about: 'Wet paths between dry corners, fast orders', tone: 2, pace: 0.8,
    map: [
      '###KKCCCCCCC#',
      'X..1.===.2..E',
      '#.##.===.##.S',
      '#.##.===.##.O',
      '#===========R',
      '#.##.===.##.R',
      '#.##3===4##.B',
      '#....===....A',
      '#####WW######',
    ],
  },
  // 75
  {
    name: 'Turtle Backs', dishes: 5, about: 'Wet stones over the water, 3 bowls', water: true, tone: 4, pace: 0.95, bowls: 3,
    map: [
      '#CCCKKOSRRCC#',
      'X...........#',
      '#..1.....2..C',
      '#...........C',
      '#~~=~~~~~=~~#',
      '#~~=~~~~~=~~#',
      'B..3.....4..#',
      'A...........#',
      '####EWW######',
    ],
  },
  // 76
  {
    name: 'Cradle Lane', dishes: 5, about: 'Go around the big bend, 3 bowls and fast orders', tone: 2, pace: 0.8, bowls: 3,
    map: [
      '#CCCKKRRSOCC#',
      'C...........#',
      'C..1.....2..#',
      'E..#.....#..#',
      '#..#.....#..#',
      '#..#.....#..#',
      'B.3#######4.#',
      'A...........#',
      '#####WW###X##',
    ],
  },
  // 77
  {
    name: 'Mirror Puddles', dishes: 6, about: 'Puddles everywhere, in the rain, fast orders', tone: 4, pace: 0.75,
    map: [
      '#KK#CCCCCBA##',
      'C...........X',
      'C.=1=.=.=2=.N',
      '#...........R',
      '#.=.=.P.=.=.O',
      '#...........S',
      '#.=3=.=.=4=.R',
      '#...........E',
      '##########WW#',
    ],
  },
  // 78
  {
    name: 'Fence Market', dishes: 5, about: 'Short walls from both sides', tone: 1, pace: 0.85,
    map: [
      '###CCC##KK###',
      'X.#...#...#.R',
      'C.#1..#..2#.O',
      'C.#...#...#.R',
      '#...........S',
      'C...#...#...E',
      'C..3#...#4..B',
      '#...#...#...A',
      '#########WW##',
    ],
  },
  // 79
  {
    name: 'Compass Lake', dishes: 6, about: 'A lake cut in two, 3 bowls and fast orders', water: true, tone: 3, pace: 0.7, bowls: 3,
    map: [
      '#CCCCC#ORRS##',
      '#.....~.....#',
      'C..1.~~~.2..K',
      'C...~~~~~...K',
      'X...........B',
      '#...~~~~~...A',
      '#..3.~~~.4..#',
      '#.....~.....E',
      '##########WW#',
    ],
  },
  // 80
  {
    name: 'Fishing Line', dishes: 5, about: 'One bridge and a basket, fast orders', water: true, tone: 0, pace: 0.8,
    map: [
      '#RRSO##CCCKK#',
      '#.....~.....#',
      'E..1..~..2..C',
      '#...........C',
      'X.....~.....#',
      'C....L~L....B',
      'C..3..~..4..A',
      '#.....~.....#',
      '####WW#######',
    ],
  },
  // 81
  {
    name: 'Lily Walk', dishes: 6, about: 'Hop between little ponds, in the rain, fast orders', water: true, tone: 2, pace: 0.75,
    map: [
      '##KKCCRSORCC#',
      '#..1.....2..#',
      '#..~..~..~..#',
      '#...........C',
      '#.~..~.~..~.C',
      'N..3.....4..C',
      'B..~..~..~..#',
      'A...........#',
      '#X####WW#E###',
    ],
  },
  // 82
  {
    name: 'Banner Poles', dishes: 5, about: 'Weave between the posts, 3 bowls', tone: 4, pace: 0.85, bowls: 3,
    map: [
      '#CCBASROR#KK#',
      '#..1.....2..C',
      '#..#..#..#..C',
      '#...........C',
      '#.....#.....X',
      '#..3.....4..#',
      '#..#..#..#..C',
      '#...........C',
      '#E#WW########',
    ],
  },
  // 83
  {
    name: 'Sliding Doors', dishes: 6, about: 'Three rooms with narrow doors, fast orders', tone: 1, pace: 0.7,
    map: [
      '##KKORSR#CCC#',
      'C.......#...#',
      'C..1#....2..E',
      '#...#...#...B',
      'C...#...#...A',
      'C...........#',
      '#..3#...#4..X',
      '#...#...#...#',
      '##########WW#',
    ],
  },
  // 84
  {
    name: 'Burst Pipe', dishes: 5, about: 'Wet paths between dry corners, 2 bowls and fast orders', tone: 3, pace: 0.8, bowls: 2,
    map: [
      '#RSORCCCKKBA#',
      'X..1.===.2..#',
      'C.##.===.##.#',
      'C.##.===.##.#',
      '#===========#',
      '#.##.===.##.#',
      'C.##3===4##.#',
      'C....===....E',
      '###WW########',
    ],
  },
  // 85
  {
    name: 'Moonlit Pools', dishes: 6, about: 'Paths between four ponds, in the rain, 3 bowls and fast orders', water: true, tone: 0, pace: 0.75, bowls: 3,
    map: [
      '##CCRRSOCCC##',
      'K..1.....2..E',
      'K.~~~~.~~~~.#',
      'B.~~~~.~~~~.#',
      'A...........#',
      'C.~~~~.~~~~.#',
      'C.~~~~.~~~~.N',
      '#..3.....4..#',
      '#####X#WW####',
    ],
  },
  // 86
  {
    name: 'Slippery Ford', dishes: 5, about: 'Wet stones over the water', water: true, tone: 2, pace: 0.85,
    map: [
      '#CKKCOSRRCBA#',
      '#...........C',
      'E..1.....2..C',
      '#...........X',
      '#~~=~~~~~=~~#',
      '#~~=~~~~~=~~#',
      'C..3.....4..#',
      'C...........#',
      '###WW########',
    ],
  },
  // 87
  {
    name: 'Centre Stage', dishes: 6, about: 'The heat is in the middle, fast orders', tone: 4, pace: 0.7,
    map: [
      '#CCC#KKCCCC##',
      '#...........#',
      '#..1.....2..#',
      '#...........X',
      'B...#####...#',
      'A...ROSR#...E',
      '#..3.....4..#',
      '#...........#',
      '######WW#####',
    ],
  },
  // 88
  {
    name: 'Heron Ford', dishes: 5, about: 'Two crossings over one stream, 3 bowls and fast orders', water: true, tone: 1, pace: 0.8, bowls: 3,
    map: [
      '#BACCKKCCCCC#',
      'S...........#',
      'O..1..#..2..#',
      'R...........#',
      'R...........#',
      '#~~.~~~~~.~~#',
      'E..3.....4..#',
      'X...........#',
      '####WW#######',
    ],
  },
  // 89
  {
    name: 'Twin Gates', dishes: 6, about: 'One long bar across the middle, in the rain, fast orders', tone: 3, pace: 0.75,
    map: [
      '#CCKKCC#CCC##',
      'N..1.....2..#',
      'R..#.....#..#',
      'O..#.....#..X',
      'S..#######..E',
      'R..#.....#..#',
      'B.3#....4#..#',
      'A...........#',
      '#########WW##',
    ],
  },
  // 90
  {
    name: 'Dragonfly Crossing', dishes: 5, about: 'One long bridge drifts across, 2 bowls', tone: 0, water: true, pace: 0.85, bowls: 2,
    bridges: [{ along: 'x', x: 8, y: 4, w: 4, h: 2, from: 8, to: 1, speed: 1.3 }],
    map: [
      '##BA#SRRO####',
      '#...........#',
      'E.1.......2.#',
      '#...........#',
      '~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~',
      '#.3.......4.C',
      'X...........C',
      '#CCCKKCC#WW##',
    ],
  },
  // 91
  {
    name: 'High Wire', dishes: 6, about: 'A basket over the gap, 3 bowls and fast orders', tone: 2, pace: 0.7, bowls: 3,
    map: [
      '#KKCC####CCC#',
      '#....#~#....S',
      'B..1.....2..R',
      'A....#~#....O',
      'C....#~#....R',
      'C....L~L....X',
      '#..3.#~#.4..#',
      '#....#~#....E',
      '#########WW##',
    ],
  },
  // 92
  {
    name: 'Three Banks', dishes: 5, about: 'Two streams to cross, fast orders', water: true, tone: 4, pace: 0.8,
    map: [
      '#CC#KKCCC#CC#',
      '#..~.....~..B',
      'S..1.....2..A',
      'O..~.....~..E',
      'R..~.....~..#',
      'R..3.....4..#',
      'X..~.....~..#',
      '#..~.....~..#',
      '#######WW####',
    ],
  },
  // 93
  {
    name: 'Rainy Ferry', dishes: 6, about: 'Two wide bridges, in the rain, fast orders', tone: 1, water: true, pace: 0.75,
    bridges: [{ along: 'x', x: 1, y: 4, w: 3, h: 2, from: 1, to: 3 }, { along: 'x', x: 9, y: 4, w: 3, h: 2, from: 9, to: 7 }],
    map: [
      '#XCCC#KK##CC#',
      '#...........#',
      '#.1.......2.C',
      '#...........C',
      '~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~',
      'E.3.......4.N',
      '#...........#',
      '###SRORBAWW##',
    ],
  },
  // 94
  {
    name: 'Double Hearth', dishes: 5, about: 'Heat split between two tables, 3 bowls', tone: 3, pace: 0.85, bowls: 3,
    map: [
      '#CC##KKCCCCC#',
      '#..1.....2..#',
      'X..##...##..#',
      '#..##...##..#',
      '#...........#',
      'B..##...##..#',
      'A.3RS...RO4.#',
      '#...........#',
      '#####WW###E##',
    ],
  },
  // 95
  {
    name: 'Rainy Lanes', dishes: 6, about: 'Two wet lanes to dash over, fast orders', tone: 0, pace: 0.7,
    map: [
      '#CCCKKBACCCC#',
      'S...=...=...#',
      'R..1=...=2..#',
      'O...=...=...#',
      'R...=...=...#',
      '#...=...=...#',
      '#..3=...=4..#',
      '#...=...=...X',
      '###WW##E#####',
    ],
  },
  // 96
  {
    name: 'Falling Steps', dishes: 5, about: 'Counters on the slant, 2 bowls and fast orders', tone: 2, pace: 0.8, bowls: 2,
    map: [
      '##CCC#RROSKK#',
      '#...........#',
      'C.#1.....2..C',
      'C..##.......C',
      '#....##.....#',
      '#......##4..B',
      '#..3.....##.A',
      '#...........#',
      '#######XE#WW#',
    ],
  },
  // 97
  {
    name: 'Firefly Park', dishes: 6, about: 'Cooking among the trees, in the rain, 3 bowls and fast orders', tone: 4, pace: 0.75, bowls: 3,
    map: [
      '#CCKKBA#CCC##',
      '#...........#',
      '#..1.....2..#',
      'O..P..P..P..C',
      'R...........C',
      'S..3.....4..E',
      'R..P..P..P..#',
      'N...........X',
      '##WW#########',
    ],
  },
  // 98
  {
    name: 'Skyline Supper', dishes: 5, about: 'A basket between two floors', tone: 1, pace: 0.85,
    map: [
      '#CCC#KKCC#CC#',
      '#...........#',
      'R..1.....2..#',
      'S..####L#####',
      'O..~~~~~~~~~#',
      'R..####L#####',
      'B..3.....4..#',
      'A...........E',
      '###WWX#######',
    ],
  },
  // 99
  {
    name: 'Crooked Creek', dishes: 6, about: 'Follow the bends of the river, fast orders', water: true, tone: 3, pace: 0.7,
    map: [
      '##CCC#KK##BA#',
      'C.......~...E',
      'C..1....~2..R',
      '#...........R',
      'C...~~~~~...O',
      'C...........S',
      '#..3~....4..#',
      '#...~.......#',
      '#X####WW#####',
    ],
  },
  // 100
  {
    name: 'Thousand Lanterns', dishes: 6, about: 'Round the lantern tree, in the rain, 3 bowls and fast orders', tone: 0, pace: 0.7, bowls: 3,
    map: [
      '#KK##CCCCCCC#',
      'B.=1.....2=.#',
      'A..##...##..#',
      'S..#.....#..#',
      'R.....P.....#',
      'O..#.....#..#',
      'R.3##...##4.#',
      'N.=.......=.X',
      '#E##WW#######',
    ],
  },
];
