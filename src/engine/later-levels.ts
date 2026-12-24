import type { Level } from './levels';

/**
 * Stages 101 to 250, in playing order, made the same way as stages 26 to 100: each was drawn up by a script
 * from a hand-made floor plan, and kept because a test cook could win it. Stages with `bridges` came later, in place of ones too narrow for four cooks. No set of 25 uses a floor plan twice.
 */
export const LATER_LEVELS: Level[] = [
  // 101
  {
    name: 'Double Range', dishes: 4, about: 'Heat split between two tables', tone: 0,
    map: [
      '#KK#CCCCC#CC#',
      'B...........E',
      'A..1.....2..#',
      '#.RO#...#SR.#',
      '#.###...###.#',
      'X...........#',
      '#..3.....4..#',
      '#...........#',
      '######WW#####',
    ],
  },
  // 102
  {
    name: 'Pillar Hall', dishes: 4, about: 'Rows of single posts', tone: 2,
    map: [
      '##KK#RSROCCC#',
      'E...........#',
      'C..1.....2..#',
      'C.#.#.#.#.#.#',
      'B...........#',
      'A...........#',
      'C.#3#.#.#4#.#',
      'C...........#',
      '####X##WW####',
    ],
  },
  // 103
  {
    name: 'Crescent Pond', dishes: 4, about: 'Around a curved pond', tone: 4, water: true,
    map: [
      '##KKCCCCCCC##',
      '#..1.....2..#',
      '#..~~~~~~~..#',
      'O..~.....~..B',
      'S..~........A',
      'R..~.....~..X',
      'R.3~~~~~~~4.#',
      '#...........E',
      '####WW#######',
    ],
  },
  // 104
  {
    name: 'Bamboo Path', dishes: 4, about: 'A row of trees down the middle', tone: 1,
    map: [
      '#ROSR#KKCCC##',
      'C...........#',
      'C..1.....2..#',
      'B...........#',
      'A.P..P.P..P.E',
      'C...........#',
      'C..3.....4..#',
      '#...........#',
      '###X##WW#####',
    ],
  },
  // 105
  {
    name: 'Comb and Brush', dishes: 4, about: 'Short walls from both sides', tone: 3,
    map: [
      '##CC##KK#CCC#',
      '#...#...#...N',
      'C..1#...#2..B',
      'C...#...#...A',
      '#...........R',
      '#.#...#...#.O',
      '#.#3..#..4#.S',
      '#.#...#...#.R',
      '#E######WW#X#',
    ],
  },
  // 106
  {
    name: 'Gutter Lane', dishes: 4, about: 'Two wet lanes to dash over', tone: 0,
    map: [
      '##CCCCCKK#BA#',
      '#...=...=...#',
      'E..1=...=2..#',
      '#...=...=...#',
      '#...=...=...R',
      'C...=...=...S',
      'C..3=...=4..O',
      '#...=...=...R',
      '###X####WW###',
    ],
  },
  // 107
  {
    name: 'Six Stools', dishes: 4, about: 'Small tables in two rows', tone: 2,
    map: [
      '##BACCKK#CCC#',
      '#..1.....2..#',
      '#.##.###.##.#',
      'X...........#',
      'O...........#',
      'R.##.###.##.C',
      'R..3.....4..C',
      'S...........#',
      '####WW###E###',
    ],
  },
  // 108
  {
    name: 'Wet Paint', dishes: 4, about: 'A big puddle in the middle', tone: 4,
    map: [
      '#KK#CCCCCCC##',
      '#...........#',
      'R..1=====2..#',
      'S..=======..B',
      'R..===P===..A',
      'O..=======..#',
      '#..3=====4..#',
      '#...........#',
      '####XEWW#####',
    ],
  },
  // 109
  {
    name: 'Washing Line', dishes: 5, about: 'A basket over the gap', tone: 1,
    map: [
      '#CCC####BACC#',
      '#....#~#....#',
      '#..1.#~#.2..#',
      'K....L~L....E',
      'K....#~#....R',
      'C....#~#....R',
      'C..3.....4..O',
      '#....#~#....S',
      '#XWW#########',
    ],
  },
  // 110
  {
    name: 'Island Garden', dishes: 5, about: 'An island in the water', tone: 3, water: true, pace: 0.85,
    map: [
      '#CCKK#CCC#CC#',
      '#..1.....2..X',
      '#.~~~...~~~.#',
      'B.~.......~.S',
      'A.~..###..~.O',
      '#.~3.....4~.R',
      '#.~~~...~~~.R',
      '#...........#',
      '#WW#######E##',
    ],
  },
  // 111
  {
    name: 'Crystal Lake', dishes: 5, about: 'A lake cut in two', tone: 0, water: true, pace: 0.9,
    map: [
      '#CCCCC##SRRO#',
      '#.....~.....K',
      '#..1.~~~.2..K',
      'E...~~~~~...C',
      '#...........C',
      '#...~~~~~...#',
      '#..3.~~~.4..B',
      '#.....~.....A',
      '#WW######X###',
    ],
  },
  // 112
  {
    name: 'Drip Lane', dishes: 5, about: 'Puddles in rows to dash over', tone: 2, pace: 0.8,
    map: [
      '#KKCCCCCSROR#',
      'B..1.....2..#',
      'A===.===.===#',
      '#...........#',
      'X.===.=.===.#',
      'C..3.....4..E',
      'C===.===.===N',
      '#...........#',
      '########WW###',
    ],
  },
  // 113
  {
    name: 'Folding Screens', dishes: 5, about: 'Three rooms with narrow doors', tone: 4, pace: 0.95,
    map: [
      '#CCC#CC##KK##',
      '#...#...#...B',
      'E..1#...#2..A',
      'C...........R',
      'C...#...#...R',
      '#...#...#...S',
      '#..3....#4..O',
      '#...#.......X',
      '#####WW######',
    ],
  },
  // 114
  {
    name: 'Zigzag Alley', dishes: 5, about: 'Zigzag from side to side', tone: 1, pace: 0.85,
    map: [
      '#CCCRRSOKKCC#',
      '#..1........X',
      '#########2..B',
      '#...........A',
      'C...........#',
      'C...#########',
      '#..3.....4..#',
      '#...........#',
      '##E#######WW#',
    ],
  },
  // 115
  {
    name: 'Harvest Moon', dishes: 5, about: 'Round the lantern tree', tone: 3, pace: 0.9, bowls: 3,
    map: [
      '#CCCBACCKKCC#',
      '#.=1.....2=.#',
      '#..##...##..#',
      '#..#.....#..#',
      '#.....P.....O',
      'E..#.....#..R',
      '#.3##...##4.R',
      '#.=.......=.S',
      '####WWX######',
    ],
  },
  // 116
  {
    name: 'Stove Island', dishes: 5, about: 'The heat is in the middle', tone: 0, pace: 0.8,
    map: [
      '##KK#CCCCCCC#',
      '#...........#',
      '#..1.....2..#',
      'B...RSRO#...#',
      'A...#####...#',
      '#...........E',
      '#..3.....4..#',
      '#...........#',
      '######WW##X##',
    ],
  },
  // 117
  {
    name: 'Balcony Post', dishes: 5, about: 'One bridge and a basket', tone: 2, pace: 0.95,
    map: [
      '##CCC###ORSR#',
      'K....#~#....C',
      'K..1.#~#.2..C',
      '#....#~#....C',
      'B...........C',
      'A....#~#....X',
      '#..3.L~L.4..#',
      'E....#~#....#',
      '#WW##########',
    ],
  },
  // 118
  {
    name: 'Grove Kitchen', dishes: 5, about: 'Trees at the corners', tone: 4, pace: 0.85,
    map: [
      '#KKCCCBACCCC#',
      'S..1.....2..#',
      'R..P.....P..#',
      'O...........#',
      'R.....#.....X',
      '#..3.....4..#',
      '#..P.....P..#',
      '#...........#',
      '##EWW########',
    ],
  },
  // 119
  {
    name: 'Quarter Rooms', dishes: 5, about: 'Four rooms with open doors', tone: 1, pace: 0.9, bowls: 3,
    map: [
      '###CCKKCCCCC#',
      '#...........#',
      'X..1..#..2..N',
      'E.....#.....O',
      'B.###...###.R',
      'A.....#.....S',
      '#..3..#..4..R',
      '#...........#',
      '########WW###',
    ],
  },
  // 120
  {
    name: 'Star Court', dishes: 5, about: 'Tables spread like a star', tone: 3, pace: 0.8,
    map: [
      '#CCC#CCCCKK##',
      '#..1.....2..B',
      'X..#..#..#..A',
      '#...........O',
      '#.##..P..##.R',
      '#..3.....4..R',
      '#..#..#..#..S',
      '#...........E',
      '##########WW#',
    ],
  },
  // 121
  {
    name: 'Twin Islands', dishes: 5, about: 'Two small lakes side by side', tone: 0, water: true, pace: 0.95,
    map: [
      '#CCCCCCCRSOR#',
      '#..1.....2..#',
      'K.~~~...~~~.#',
      'K.~~~...~~~.#',
      'B.~~~...~~~.#',
      'A.~~~...~~~.#',
      '#.~~~...~~~.#',
      '#..3.....4..#',
      '#XE#######WW#',
    ],
  },
  // 122
  {
    name: 'Arrow Yard', dishes: 6, about: 'Tables shaped like an arrow', tone: 2, pace: 0.85,
    map: [
      '#KKCCCCCORSR#',
      '#...........#',
      'B..1..#..2..#',
      'A....###....#',
      '#...##.##...#',
      '#..##...##..#',
      '#..3.....4..C',
      '#...........C',
      '###WWE#####X#',
    ],
  },
  // 123
  {
    name: 'Long Table', dishes: 5, about: 'One long table to walk around', tone: 4, pace: 0.9, bowls: 3,
    map: [
      '#CCKKBACCCCC#',
      '#...........#',
      '#..1.....2..#',
      'R...........X',
      'S..#######..E',
      'O..#######..#',
      'R..3.....4..#',
      '#...........#',
      '#WW##########',
    ],
  },
  // 124
  {
    name: 'Winding Water', dishes: 6, about: 'Follow the bends of the river', tone: 1, water: true, pace: 0.8,
    map: [
      '#KK##CCRSOR##',
      'E...~.......C',
      '#..1~....2..C',
      'B...........#',
      'A...~~~~~...X',
      'C...........#',
      'C..3....~4..#',
      'C.......~...#',
      '##WW#########',
    ],
  },
  // 125
  {
    name: 'Stream and Stones', dishes: 6, about: 'Wet stones across the stream', tone: 3, water: true, pace: 0.95, bowls: 3,
    map: [
      '#KKBA###OSRR#',
      '#....~~~....#',
      'C..1.===.2..C',
      'C....~~~....C',
      '#....~~~....C',
      'X....~~~....C',
      'N..3.===.4..C',
      'E....~~~....#',
      '##WW#########',
    ],
  },
  // 126
  {
    name: 'Barge Basket', dishes: 4, about: 'One bridge and a basket', tone: 0, water: true,
    map: [
      '##KKCC#CCBA##',
      'C.....~.....#',
      'C..1..~..2..S',
      'C...........O',
      '#.....~.....R',
      'X....L~L....R',
      'E..3..~..4..#',
      '#.....~.....#',
      '##WW#########',
    ],
  },
  // 127
  {
    name: 'Polka Puddles', dishes: 4, about: 'Puddles everywhere', tone: 3,
    map: [
      '#CCCC#KKCCC##',
      'B...........#',
      'A.=1=.=.=2=.E',
      'R...........#',
      'S.=.=.P.=.=.#',
      'O...........#',
      'R.=3=.=.=4=.#',
      'X...........#',
      '#########WW##',
    ],
  },
  // 128
  {
    name: 'Hourglass', dishes: 4, about: 'Narrow in the middle', tone: 0,
    map: [
      '##KK#RORSCCC#',
      '#..1.....2..#',
      'B..#######..E',
      'A....###....#',
      'C...........#',
      'C..3.###.4..#',
      'C..#######..#',
      'C...........#',
      '##X######WW##',
    ],
  },
  // 129
  {
    name: 'Cooking Circle', dishes: 4, about: 'The heat is in the middle', tone: 2,
    map: [
      '##CCC#CCKKCC#',
      '#...........#',
      'B..1.....2..#',
      'A....RSO....#',
      '#....#R#....X',
      '#...........#',
      '#..3.....4..#',
      '#...........#',
      '#######EWW###',
    ],
  },
  // 130
  {
    name: "Tinker's Yard", dishes: 4, about: 'Heat split between two tables', tone: 4,
    map: [
      '##CCKK#CCCCC#',
      '#..1.....2..B',
      'X..##...##..A',
      '#..##...##..#',
      '#...........#',
      '#..##...##..#',
      'N.3SO...RR4.#',
      '#...........E',
      '######WW#####',
    ],
  },
  // 131
  {
    name: 'Lightning Alley', dishes: 4, about: 'Zigzag from side to side', tone: 1,
    map: [
      '##RRSOCCCKK##',
      '#........2..#',
      'C..1#########',
      'C...........C',
      '#...........C',
      '#########...B',
      '#..3.....4..A',
      'X...........#',
      '####E##WW####',
    ],
  },
  // 132
  {
    name: 'Two Rivers', dishes: 5, about: 'A kitchen island between two rivers', tone: 3, water: true,
    bridges: [{ along: 'y', x: 3, y: 1, w: 2, h: 2, from: 1, to: 6 }, { along: 'y', x: 8, y: 6, w: 2, h: 2, from: 6, to: 1 }],
    map: [
      '#CC~~X##~~BA#',
      '#..~~...~~..#',
      'C.1~~...~~2.E',
      'C..~~...~~..R',
      'C..~~.#.~~..O',
      '#..~~...~~..R',
      '#.3~~...~~4.S',
      '#..~~...~~..#',
      '#CC~~KK#~~WW#',
    ],
  },
  // 133
  {
    name: 'Half Moon Lake', dishes: 5, about: 'Around a curved pond', tone: 0, water: true, pace: 0.8,
    map: [
      '#KKCCCCCOSRR#',
      'B..1.....2..#',
      'A..~~~~~~~..#',
      '#..~.....~..#',
      '#..~........X',
      'C..~.....~..E',
      'C.3~~~~~~~4.#',
      '#...........#',
      '########WW###',
    ],
  },
  // 134
  {
    name: 'Loft Supper', dishes: 5, about: 'A basket between two floors', tone: 2, pace: 0.95,
    map: [
      '#CCKK##CCCCC#',
      'O...........#',
      'S..1.....2..#',
      'R..####L#####',
      'R..~~~~~~~~~#',
      'E..####L#####',
      'B..3.....4..#',
      'A...........#',
      '###WW####X###',
    ],
  },
  // 135
  {
    name: 'Four Rooms', dishes: 5, about: 'Four rooms with open doors', tone: 4, pace: 0.85,
    map: [
      '##CCCKKROSR##',
      '#...........#',
      'C..1..#..2..C',
      'C.....#.....C',
      '#.###...###.#',
      '#.....#.....B',
      'X..3..#..4..A',
      '#...........#',
      '######EWW####',
    ],
  },
  // 136
  {
    name: 'Paper Plane', dishes: 5, about: 'Tables shaped like an arrow', tone: 1, pace: 0.9, bowls: 3,
    map: [
      '#KKCCBARORS##',
      'C...........#',
      'C..1.....2..#',
      'C..##...##..#',
      'C...##.##...E',
      'C....###....#',
      '#..3..#..4..#',
      '#...........#',
      '#WW#####X####',
    ],
  },
  // 137
  {
    name: 'Duck Ponds', dishes: 5, about: 'Paths between four ponds', tone: 3, water: true, pace: 0.8,
    map: [
      '##CC#KK#CCC##',
      '#..1.....2..B',
      '#.~~~~.~~~~.A',
      'C.~~~~.~~~~.N',
      'C...........R',
      'X.~~~~.~~~~.S',
      '#.~~~~.~~~~.R',
      '#..3.....4..O',
      '####E###WW###',
    ],
  },
  // 138
  {
    name: 'Tadpole Garden', dishes: 5, about: 'Hop between little ponds', tone: 0, water: true, pace: 0.95,
    map: [
      '#CCCKK#CCCC##',
      'O..1.....2..#',
      'R..~..~..~..#',
      'R...........#',
      'S.~..~.~..~.#',
      'B..3.....4..#',
      'A..~..~..~..#',
      '#...........#',
      '##WW####X##E#',
    ],
  },
  // 139
  {
    name: 'Pine Clearing', dishes: 5, about: 'Trees at the corners', tone: 2, pace: 0.85,
    map: [
      '#CCCCC#KKCC##',
      '#..1.....2..#',
      'B..P.....P..#',
      'A...........R',
      '#.....#.....S',
      '#..3.....4..O',
      '#..P.....P..R',
      'X...........#',
      '#E#####WW####',
    ],
  },
  // 140
  {
    name: 'Lily Island', dishes: 5, about: 'An island in the water', tone: 4, water: true, pace: 0.9, bowls: 3,
    map: [
      '##CCCKKCCCC##',
      '#..1.....2..#',
      'E.~~~...~~~.O',
      '#.~.......~.R',
      '#.~..###..~.S',
      '#.~3.....4~.R',
      'X.~~~...~~~.B',
      '#...........A',
      '####WW#######',
    ],
  },
  // 141
  {
    name: 'Side Pockets', dishes: 5, about: 'Corners to tuck things away', tone: 1, pace: 0.8,
    map: [
      '##KK#CCCCCCC#',
      '#..1.....2..#',
      '#.##.....##.B',
      '#.#.......#.A',
      '#...........S',
      '#.#3.....4#.R',
      '#.##.....##.O',
      '#...........R',
      '####X##E#WW##',
    ],
  },
  // 142
  {
    name: 'Tea Tables', dishes: 5, about: 'Small tables in two rows', tone: 3, pace: 0.95,
    map: [
      '###CCCKKCCCC#',
      'O...........#',
      'R..1.....2..#',
      'S.##.###.##.#',
      'R...........#',
      '#..3.....4..#',
      'B.##.###.##.#',
      'A...........#',
      '#X##WW##E####',
    ],
  },
  // 143
  {
    name: 'Post Office Yard', dishes: 5, about: 'Weave between the posts', tone: 0, pace: 0.85,
    map: [
      '###CCCKKCCCC#',
      '#..1.....2..B',
      '#..#..#..#..A',
      'E...........R',
      '#.....#.....S',
      '#..3.....4..R',
      '#..#..#..#..O',
      'X...........#',
      '######WW#####',
    ],
  },
  // 144
  {
    name: 'Cargo Bay', dishes: 5, about: 'Two bridges and a basket', tone: 2, water: true, pace: 0.9, bowls: 3,
    map: [
      '#CCKK###BACC#',
      '#....~~~....#',
      '#..1.....2..N',
      'C....~~~....S',
      'C....L~L....O',
      'C....~~~....R',
      '#..3.....4..R',
      'E....~~~....#',
      '#########XWW#',
    ],
  },
  // 145
  {
    name: 'Hedge Maze', dishes: 6, about: 'Find the way through the hedges', tone: 4, pace: 0.8,
    map: [
      '#CCKKCC##CCC#',
      'E..1.....2..#',
      'B.###.#.###.#',
      'A.#...#...#.#',
      'R...#...#...#',
      'O.#3..#..4#.#',
      'R.###.#.###.#',
      'S...........#',
      '#######WW##X#',
    ],
  },
  // 146
  {
    name: 'Willow Avenue', dishes: 5, about: 'A row of trees down the middle', tone: 1, pace: 0.95,
    map: [
      '#CCCKK#CC#CC#',
      'B...........#',
      'A..1.....2..R',
      '#...........O',
      '#.P..P.P..P.S',
      '#...........R',
      '#..3.....4..X',
      '#...........E',
      '########WW###',
    ],
  },
  // 147
  {
    name: 'Mop Corner', dishes: 6, about: 'A big puddle in the middle', tone: 3, pace: 0.85,
    map: [
      '#SORRCCCKKCC#',
      '#...........#',
      'B..1=====2..#',
      'A..=======..#',
      'C..===P===..X',
      'C..=======..#',
      '#..3=====4..#',
      '#...........#',
      '#WW###E######',
    ],
  },
  // 148
  {
    name: 'Frog Stones', dishes: 5, about: 'Wet stones over the water', tone: 0, water: true, pace: 0.9, bowls: 3,
    map: [
      '#ORRSCCBA#KK#',
      '#...........E',
      '#..1.....2..X',
      '#~~=~~~~~=~~#',
      '#~~=~~~~~=~~#',
      '#...........C',
      'C..3.....4..C',
      'C...........C',
      '#########WW##',
    ],
  },
  // 149
  {
    name: 'Two Boats', dishes: 6, about: 'Two small lakes side by side', tone: 2, water: true, pace: 0.8,
    map: [
      '#CCCOSRRKKCC#',
      '#..1.....2..#',
      '#.~~~...~~~.#',
      'E.~~~...~~~.B',
      '#.~~~...~~~.A',
      '#.~~~...~~~.#',
      '#.~~~...~~~.C',
      '#..3.....4..C',
      '##WW####X####',
    ],
  },
  // 150
  {
    name: 'Long Bar', dishes: 6, about: 'One long bar across the middle', tone: 4, pace: 0.95, bowls: 3,
    map: [
      '#CC#KK#CCCCC#',
      'N..1.....2..#',
      'B..#.....#..#',
      'A..#.....#..#',
      'R..#######..#',
      'S..#.....#..#',
      'O.3#....4#..#',
      'R...........X',
      '#####E##WW###',
    ],
  },
  // 151
  {
    name: 'Sloping Lane', dishes: 4, about: 'Counters on the slant', tone: 2,
    map: [
      '##SRORKKCCC##',
      '#...........#',
      'C.#1.....2..#',
      'C..##.......X',
      'B....##.....#',
      'A......##4..#',
      'C..3.....##.#',
      'C...........#',
      '###E###WW####',
    ],
  },
  // 152
  {
    name: 'Twin Bridges', dishes: 4, about: 'Two bridges slide apart and together', tone: 4, water: true,
    bridges: [{ along: 'x', x: 4, y: 3, w: 2, h: 2, from: 4, to: 1 }, { along: 'x', x: 7, y: 3, w: 2, h: 2, from: 7, to: 10 }],
    map: [
      '##KK#CC#CCC##',
      '#...........C',
      '#.1.......2.C',
      '~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~',
      '#...........#',
      '#.3.#...#.4.#',
      '#...........E',
      '#XWW#SORRBA##',
    ],
  },
  // 153
  {
    name: 'Big Bend', dishes: 4, about: 'Go around the big bend', tone: 1,
    map: [
      '#CCKKCCBACCC#',
      '#...........O',
      '#..1.....2..R',
      '#..#.....#..R',
      '#..#.....#..S',
      '#..#.....#..X',
      '#.3#######4.#',
      '#...........#',
      '###WW####E###',
    ],
  },
  // 154
  {
    name: 'Old Mill Stream', dishes: 4, about: 'Two crossings over one stream', tone: 3, water: true,
    map: [
      '##KK#CCCCCCC#',
      'X...........O',
      '#..1..#..2..S',
      '#...........R',
      '#...........R',
      '#~~.~~~~~.~~#',
      '#..3.....4..B',
      '#...........A',
      '########WWE##',
    ],
  },
  // 155
  {
    name: 'Double Brook', dishes: 5, about: 'Two streams to cross', tone: 0, water: true,
    map: [
      '#CC#CCKK##BA#',
      'X..~.....~..#',
      'E..1.....2..#',
      'R..~.....~..C',
      'O..~.....~..C',
      'S..3.....4..C',
      'R..~.....~..#',
      'N..~.....~..#',
      '######WW#####',
    ],
  },
  // 156
  {
    name: 'Market Cross', dishes: 5, about: 'Four lanes meet in the middle', tone: 2, pace: 0.85,
    map: [
      '##ORSRCCCKK##',
      '#..1.....2..#',
      '#..##...##..X',
      'C..#.....#..#',
      'C...........C',
      'B..#.....#..C',
      'A.3##...##4.#',
      '#...........E',
      '#WW##########',
    ],
  },
  // 157
  {
    name: 'Pear Orchard', dishes: 5, about: 'Cooking among the trees', tone: 4, pace: 0.9,
    map: [
      '##KKORSRBACC#',
      '#...........X',
      '#..1.....2..#',
      '#..P..P..P..C',
      '#...........C',
      '#..3.....4..C',
      '#..P..P..P..C',
      '#...........C',
      '#####WWE#####',
    ],
  },
  // 158
  {
    name: 'Twin Ovens', dishes: 5, about: 'Heat split between two tables', tone: 1, pace: 0.8,
    map: [
      '#CCKK#CCC#CC#',
      'B...........#',
      'A..1.....2..#',
      '#...........#',
      '#.###...###.#',
      '#.RS#...#OR.#',
      '#..3.....4..X',
      '#...........#',
      '######WW###E#',
    ],
  },
  // 159
  {
    name: 'Paired Lanterns', dishes: 5, about: 'Two small lakes side by side', tone: 3, water: true, pace: 0.95,
    map: [
      '#KKROSR#CCC##',
      'C..1.....2..#',
      'C.~~~...~~~.#',
      'C.~~~...~~~.#',
      'C.~~~...~~~.#',
      'B.~~~...~~~.#',
      'A.~~~...~~~.#',
      '#..3.....4..E',
      '###X######WW#',
    ],
  },
  // 160
  {
    name: 'Willow Drift', dishes: 5, about: 'One bridge drifts along the river', tone: 1, water: true, pace: 0.85,
    bridges: [{ along: 'y', x: 7, y: 1, w: 2, h: 2, from: 1, to: 6, speed: 1.4 }],
    map: [
      '##RSOR#~~#CC#',
      'B......~~...#',
      'A.1....~~.2.K',
      '#......~~...K',
      'X..#...~~...#',
      '#......~~...C',
      '#.3....~~.4.C',
      '#......~~...#',
      '#E##WW#~~CCC#',
    ],
  },
  // 161
  {
    name: 'Festival Canals', dishes: 5, about: 'Two bridges slide in step', tone: 2, water: true, pace: 0.9, bowls: 3,
    bridges: [{ along: 'y', x: 4, y: 1, w: 2, h: 2, from: 1, to: 6 }, { along: 'y', x: 9, y: 1, w: 1, h: 2, from: 1, to: 6 }],
    map: [
      '##E#~~#KK~###',
      '#...~~...~..#',
      '#.1.~~...~2.#',
      '#...~~...~..C',
      'R...~~...~..C',
      'S...~~...~..C',
      'O.3.~~...~4.C',
      'R...~~...~..C',
      '#WW#~~BAX~CC#',
    ],
  },
  // 162
  {
    name: 'Dockside Relay', dishes: 5, about: 'Two bridges and a basket', tone: 4, water: true, pace: 0.8,
    map: [
      '##KK#####CCC#',
      'N....~~~....#',
      'B..1.....2..C',
      'A....~~~....C',
      'R....L~L....C',
      'R....~~~....C',
      'S..3.....4..#',
      'O....~~~....#',
      '###X####WW#E#',
    ],
  },
  // 163
  {
    name: 'Turtle Island', dishes: 5, about: 'An island in the water', tone: 1, water: true, pace: 0.95,
    map: [
      '#CCCCCKKCCBA#',
      '#..1.....2..#',
      'X.~~~...~~~.E',
      '#.~.......~.R',
      '#.~..###..~.S',
      '#.~3.....4~.O',
      '#.~~~...~~~.R',
      '#...........#',
      '#######WW####',
    ],
  },
  // 164
  {
    name: 'Temple Steps', dishes: 5, about: 'Rows of single posts', tone: 3, pace: 0.85,
    map: [
      '#CCRRSOCCKK##',
      'B...........#',
      'A..1.....2..#',
      'E.#.#.#.#.#.#',
      '#...........#',
      '#...........C',
      'X.#3#.#.#4#.C',
      '#...........C',
      '###WW########',
    ],
  },
  // 165
  {
    name: 'Butterfly Court', dishes: 5, about: 'Narrow in the middle', tone: 0, pace: 0.9, bowls: 3,
    map: [
      '#KKCCBA#CCC##',
      '#..1.....2..C',
      'E..#######..C',
      '#....###....#',
      'R...........#',
      'R..3.###.4..#',
      'S..#######..X',
      'O...........#',
      '##WW#########',
    ],
  },
  // 166
  {
    name: 'Fire Ring', dishes: 5, about: 'The heat is in the middle', tone: 2, pace: 0.8,
    map: [
      '##CCC#KKBACC#',
      '#...........#',
      '#..1.....2..X',
      '#....RRO....#',
      'C....#S#....#',
      'C...........#',
      '#..3.....4..#',
      '#...........#',
      '###E#WW######',
    ],
  },
  // 167
  {
    name: 'Snowflake Yard', dishes: 5, about: 'Tables spread like a star', tone: 4, pace: 0.95,
    map: [
      '#RSROKK#CCC##',
      'B..1.....2..#',
      'A..#..#..#..#',
      '#...........#',
      'C.##..P..##.#',
      'C..3.....4..#',
      'C..#..#..#..#',
      'C...........X',
      '###WW######E#',
    ],
  },
  // 168
  {
    name: 'Card Tables', dishes: 6, about: 'Small tables in two rows', tone: 1, pace: 0.85,
    map: [
      '##KKRSROCCC##',
      '#...........#',
      'B..1.....2..#',
      'A.##.###.##.#',
      'C...........#',
      'C..3.....4..#',
      'C.##.###.##.#',
      'C...........#',
      '#####X##WWE##',
    ],
  },
  // 169
  {
    name: 'Maple Row', dishes: 5, about: 'A row of trees down the middle', tone: 3, pace: 0.9, bowls: 3,
    map: [
      '#CCRRSOCCKK##',
      '#...........#',
      'B..1.....2..#',
      'A...........#',
      'C.P..P.P..P.N',
      'C...........#',
      'C..3.....4..#',
      'E...........#',
      '##WW#####X###',
    ],
  },
  // 170
  {
    name: 'Wash House', dishes: 6, about: 'Wet paths between dry corners', tone: 0, pace: 0.8,
    map: [
      '#CC##CCKKCCC#',
      '#..1.===.2..#',
      '#.##.===.##.O',
      '#.##.===.##.R',
      '#===========R',
      '#.##.===.##.S',
      '#.##3===4##.B',
      '#....===....A',
      '######WWEX###',
    ],
  },
  // 171
  {
    name: 'Cable Car', dishes: 5, about: 'One bridge and a basket', tone: 2, pace: 0.95,
    map: [
      '##CCC###CCBA#',
      'C....#~#....#',
      'C..1.L~L.2..R',
      '#....#~#....O',
      'E...........S',
      '#....#~#....R',
      'K..3.#~#.4..#',
      'K....#~#....#',
      '###WW###X####',
    ],
  },
  // 172
  {
    name: 'Riverside Walk', dishes: 6, about: 'A river with one bridge', tone: 4, water: true, pace: 0.85, bowls: 2,
    map: [
      '#CCRSROKKCCC#',
      '#...........B',
      '#..1.....2..A',
      '#~~~~~.~~~~~#',
      '#~~~~~.~~~~~#',
      '#...........#',
      '#..3.....4..C',
      '#...........C',
      '###XWW####E##',
    ],
  },
  // 173
  {
    name: 'Mossy Ford', dishes: 5, about: 'Wet stones across the stream', tone: 1, water: true, pace: 0.9, bowls: 3,
    map: [
      '#KKCC###SRRO#',
      'B....~~~....C',
      'A..1.===.2..C',
      'E....~~~....C',
      '#....~~~....X',
      '#....~~~....C',
      '#..3.===.4..C',
      '#....~~~....#',
      '#WW##########',
    ],
  },
  // 174
  {
    name: 'Wild Goose', dishes: 6, about: 'Tables shaped like an arrow', tone: 3, pace: 0.8,
    map: [
      '#CCCCORSRCCC#',
      'B...........#',
      'A..1..#..2..K',
      '#....###....K',
      '#...##.##...#',
      '#..##...##..#',
      '#..3.....4..#',
      'E...........X',
      '#######WW####',
    ],
  },
  // 175
  {
    name: 'Alcove Lane', dishes: 6, about: 'Corners to tuck things away', tone: 0, pace: 0.9, bowls: 3,
    map: [
      '#KKCCSORRCCC#',
      'X..1.....2..N',
      'B.##.....##.#',
      'A.#.......#.#',
      'E...........#',
      'C.#3.....4#.#',
      'C.##.....##.#',
      '#...........#',
      '#####WW######',
    ],
  },
  // 176
  {
    name: 'Picket Lane', dishes: 4, about: 'Short walls from both sides', tone: 3,
    map: [
      '#CCC#CC###CC#',
      '#...#...#...E',
      'B..1#...#2..#',
      'A...#...#...R',
      'K...........S',
      'K.#...#...#.R',
      '#.#3..#..4#.O',
      '#.#...#...#.#',
      '#####X##WW###',
    ],
  },
  // 177
  {
    name: 'Four Corners', dishes: 4, about: 'Four lanes meet in the middle', tone: 0,
    map: [
      '##RORSCCKKCC#',
      '#..1.....2..B',
      '#..##...##..A',
      '#..#.....#..E',
      '#...........#',
      '#..#.....#..C',
      '#.3##...##4.C',
      '#...........C',
      '###X######WW#',
    ],
  },
  // 178
  {
    name: 'Garden Maze', dishes: 5, about: 'Find the way through the hedges', tone: 2,
    map: [
      '##BAKKRROSCC#',
      '#..1.....2..#',
      'C.###.#.###.#',
      'C.#...#...#.#',
      'C...#...#...#',
      'C.#3..#..4#.E',
      'C.###.#.###.#',
      '#...........#',
      '###X###WW####',
    ],
  },
  // 179
  {
    name: 'Mill Race', dishes: 5, about: 'A river with one bridge', tone: 4, water: true, pace: 0.8,
    map: [
      '#CCKKOSRRCCC#',
      '#...........#',
      '#..1.....2..B',
      '#...........A',
      '#~~~~~.~~~~~#',
      '#~~~~~.~~~~~#',
      'C..3.....4..#',
      'C...........X',
      '####E##WW####',
    ],
  },
  // 180
  {
    name: 'Umbrella Alley', dishes: 5, about: 'Two wet lanes to dash over', tone: 1, pace: 0.95,
    map: [
      '##CCCCC#KKCC#',
      '#...=...=...B',
      '#..1=...=2..A',
      '#...=...=...R',
      '#...=...=...O',
      'X...=...=...R',
      '#..3=...=4..S',
      '#...=...=...N',
      '####EWW######',
    ],
  },
  // 181
  {
    name: 'Harbour Hoist', dishes: 5, about: 'Two bridges and a basket', tone: 3, water: true, pace: 0.85,
    map: [
      '#BAKK####CCC#',
      '#....~~~....#',
      'C..1.....2..O',
      'C....~~~....R',
      'C....L~L....R',
      'C....~~~....S',
      '#..3.....4..#',
      'E....~~~....#',
      '##WW#######X#',
    ],
  },
  // 182
  {
    name: 'Blossom Court', dishes: 5, about: 'Trees at the corners', tone: 0, pace: 0.9, bowls: 3,
    map: [
      '#CCC#ORRS#KK#',
      '#..1.....2..C',
      '#..P.....P..C',
      '#...........B',
      '#.....#.....A',
      '#..3.....4..C',
      '#..P.....P..C',
      '#...........#',
      '#####WWE##X##',
    ],
  },
  // 183
  {
    name: 'Evening Plaza', dishes: 5, about: 'Round the lantern tree', tone: 2, pace: 0.8,
    map: [
      '##CCCBA#CCKK#',
      '#.=1.....2=.#',
      'X..##...##..#',
      '#..#.....#..R',
      'C.....P.....O',
      'C..#.....#..R',
      '#.3##...##4.S',
      '#.=.......=.#',
      '###E####WW###',
    ],
  },
  // 184
  {
    name: 'Kite Tail', dishes: 5, about: 'Tables shaped like an arrow', tone: 4, pace: 0.95,
    map: [
      '###CCCCCBACC#',
      'K...........R',
      'K..1.....2..O',
      '#..##...##..S',
      '#...##.##...R',
      '#....###....#',
      '#..3..#..4..#',
      '#...........E',
      '#X#######WW##',
    ],
  },
  // 185
  {
    name: 'Leaky Roof', dishes: 5, about: 'Puddles in rows to dash over', tone: 1, pace: 0.85,
    map: [
      '#CCCCKK#CCC##',
      '#..1.....2..O',
      '#===.===.===R',
      '#...........S',
      '#.===.=.===.R',
      '#..3.....4..B',
      '#===.===.===A',
      '#...........X',
      '#WW#####E####',
    ],
  },
  // 186
  {
    name: 'Parade Canals', dishes: 5, about: 'Two narrow canals, two bridges', tone: 3, water: true, pace: 0.9, bowls: 3,
    bridges: [{ along: 'y', x: 3, y: 6, w: 1, h: 2, from: 6, to: 1, speed: 1.3 }, { along: 'y', x: 9, y: 1, w: 1, h: 2, from: 1, to: 6, speed: 1.3 }],
    map: [
      '#BA~#####~X##',
      '#..~.....~..#',
      '#.1~.....~2.C',
      'R..~.....~..C',
      'O..~.#.#.~..C',
      'R..~.....~..#',
      'S.3~.....~4.C',
      'E..~.....~..C',
      '#WW~#KK##~CC#',
    ],
  },
  // 187
  {
    name: 'Compass Rose', dishes: 5, about: 'Tables spread like a star', tone: 0, pace: 0.8,
    map: [
      '#CCCKK#CC#CC#',
      '#..1.....2..N',
      'X..#..#..#..R',
      '#...........O',
      '#.##..P..##.R',
      '#..3.....4..S',
      'E..#..#..#..B',
      '#...........A',
      '###WW########',
    ],
  },
  // 188
  {
    name: 'Heron Steps', dishes: 5, about: 'Wet stones across the stream', tone: 2, water: true, pace: 0.95,
    map: [
      '#CCKK###SROR#',
      '#....~~~....#',
      'C..1.===.2..#',
      'C....~~~....#',
      'C....~~~....X',
      'C....~~~....B',
      'C..3.===.4..A',
      '#....~~~....E',
      '##########WW#',
    ],
  },
  // 189
  {
    name: 'Kite Lake', dishes: 5, about: 'A lake cut in two', tone: 4, water: true, pace: 0.85,
    map: [
      '#CCCCC###CC##',
      'R.....~.....B',
      'R..1.~~~.2..A',
      'S...~~~~~...K',
      'O...........K',
      '#...~~~~~...#',
      '#..3.~~~.4..#',
      'X.....~.....#',
      '###WW###E####',
    ],
  },
  // 190
  {
    name: 'Two Hearths', dishes: 5, about: 'Heat split between two tables', tone: 1, pace: 0.9, bowls: 3,
    map: [
      '###CCCCCCCKK#',
      '#...........B',
      '#..1.....2..A',
      '#.RO#...#RS.#',
      '#.###...###.#',
      '#...........#',
      '#..3.....4..#',
      '#...........#',
      '###X###WW##E#',
    ],
  },
  // 191
  {
    name: 'Banquet Row', dishes: 6, about: 'One long table to walk around', tone: 3, pace: 0.8,
    map: [
      '#CCCC#CCCKK##',
      'B...........O',
      'A..1.....2..S',
      'X..#######..R',
      '#..#######..R',
      '#...........#',
      '#..3.....4..#',
      '#...........#',
      '#########WWE#',
    ],
  },
  // 192
  {
    name: 'Pulley Lane', dishes: 5, about: 'One bridge and a basket', tone: 0, pace: 0.95,
    map: [
      '#KKCC###CCC##',
      'S....#~#....#',
      'O..1.L~L.2..C',
      'R....#~#....C',
      'R...........X',
      '#....#~#....#',
      'B..3.#~#.4..#',
      'A....#~#....#',
      '##WW######E##',
    ],
  },
  // 193
  {
    name: 'Heart of the House', dishes: 6, about: 'The heat is in the middle', tone: 2, pace: 0.85,
    map: [
      '#BACCCCCKKCC#',
      '#...........#',
      '#..1.....2..#',
      '#...ORRS#...#',
      '#...#####...X',
      '#...........#',
      '#..3.....4..#',
      '#...........#',
      '#E######WW###',
    ],
  },
  // 194
  {
    name: 'Paper House', dishes: 5, about: 'Four rooms with open doors', tone: 4, pace: 0.9, bowls: 3,
    map: [
      '#SORR#CCCKK##',
      '#...........B',
      '#..1..#..2..A',
      '#.....#.....C',
      'N.###...###.C',
      'X.....#.....C',
      '#..3..#..4..C',
      '#...........#',
      '###WW######E#',
    ],
  },
  // 195
  {
    name: 'Snake River', dishes: 6, about: 'Follow the bends of the river', tone: 1, water: true, pace: 0.8,
    map: [
      '#CCCCCKK##CC#',
      '#.......~...S',
      '#..1....~2..R',
      '#...........O',
      '#...~~~~~...R',
      'B...........#',
      'A..3~....4..E',
      '#...~.......#',
      '#####X##WW###',
    ],
  },
  // 196
  {
    name: 'Mirror Shores', dishes: 5, about: 'Two small lakes side by side', tone: 3, water: true, pace: 0.95,
    map: [
      '#CC#CCC#KKCC#',
      'O..1.....2..#',
      'R.~~~...~~~.#',
      'S.~~~...~~~.E',
      'R.~~~...~~~.#',
      '#.~~~...~~~.#',
      'B.~~~...~~~.#',
      'A..3.....4..#',
      '###WW###X####',
    ],
  },
  // 197
  {
    name: 'Three Doors', dishes: 6, about: 'Three rooms with narrow doors', tone: 0, pace: 0.85, bowls: 2,
    map: [
      '#CCC##KK#BA##',
      '#...#...#...#',
      'O..1#...#2..#',
      'R...........C',
      'S...#...#...C',
      'R...#...#...C',
      'E..3#....4..C',
      '#.......#...#',
      '###WW#####X##',
    ],
  },
  // 198
  {
    name: 'Across the Gap', dishes: 5, about: 'A basket over the gap', tone: 2, pace: 0.85, bowls: 3,
    map: [
      '#ORSR###CKKC#',
      'C....#~#....#',
      'C..1.....2..C',
      '#....#~#....C',
      'X....#~#....C',
      '#....L~L....B',
      'E..3.#~#.4..A',
      '#....#~#....#',
      '##WW#########',
    ],
  },
  // 199
  {
    name: 'Bow Tie', dishes: 6, about: 'Narrow in the middle', tone: 4, pace: 0.75,
    map: [
      '#CCCCCCC#KK##',
      '#..1.....2..#',
      '#..#######..B',
      '#....###....A',
      '#...........R',
      'E..3.###.4..O',
      '#..#######..S',
      '#...........R',
      '##XWW########',
    ],
  },
  // 200
  {
    name: 'Swan Curve', dishes: 6, about: 'Around a curved pond', tone: 1, water: true, pace: 0.9, bowls: 3,
    map: [
      '##CCKK#CCCCC#',
      'E..1.....2..N',
      '#..~~~~~~~..O',
      '#..~.....~..S',
      'X........~..R',
      '#..~.....~..R',
      '#.3~~~~~~~4.B',
      '#...........A',
      '#########WW##',
    ],
  },
  // 201
  {
    name: 'Four Mirrors', dishes: 5, about: 'Paths between four ponds', tone: 4, water: true,
    map: [
      '###CCCCCKKCC#',
      '#..1.....2..R',
      '#.~~~~.~~~~.S',
      '#.~~~~.~~~~.R',
      '#...........O',
      '#.~~~~.~~~~.B',
      '#.~~~~.~~~~.A',
      '#..3.....4..E',
      '#####X##WW###',
    ],
  },
  // 202
  {
    name: 'Ribbon Poles', dishes: 5, about: 'Weave between the posts', tone: 1, pace: 0.85,
    map: [
      '#KKRRSOCCCCC#',
      '#..1.....2..#',
      'E..#..#..#..#',
      'B...........#',
      'A.....#.....#',
      '#..3.....4..#',
      'C..#..#..#..#',
      'C...........X',
      '##WW#########',
    ],
  },
  // 203
  {
    name: 'Silver Bow', dishes: 5, about: 'Around a curved pond', tone: 3, water: true, pace: 0.9,
    map: [
      '#CCKKCCCRSOR#',
      '#..1.....2..B',
      '#..~~~~~~~..A',
      '#..~.....~..#',
      'E..~........#',
      'X..~.....~..C',
      '#.3~~~~~~~4.C',
      '#...........#',
      '#####WW######',
    ],
  },
  // 204
  {
    name: 'Dewdrop Ponds', dishes: 5, about: 'Hop between little ponds', tone: 0, water: true, pace: 0.8,
    map: [
      '#CCSRORCCCCC#',
      '#..1.....2..#',
      '#..~..~..~..B',
      '#...........A',
      'X.~..~.~..~.K',
      '#..3.....4..K',
      '#..~..~..~..#',
      '#...........#',
      '######E##WW##',
    ],
  },
  // 205
  {
    name: 'Folded Paper', dishes: 5, about: 'Zigzag from side to side', tone: 2, pace: 0.95,
    map: [
      '#CC#KKCC#CCC#',
      'N...........#',
      'R..1.....2..X',
      'R...#########',
      'O...........B',
      'S..3........A',
      '#########4..#',
      'E...........#',
      '#####WW######',
    ],
  },
  // 206
  {
    name: 'Garden Gate', dishes: 5, about: 'One long bar across the middle', tone: 4, pace: 0.85,
    map: [
      '#CCCCCCCKK###',
      '#..1.....2..X',
      '#..#.....#..#',
      '#..#.....#..#',
      'R..#######..B',
      'R..#.....#..A',
      'O.3#....4#..#',
      'S...........#',
      '#####WWE#####',
    ],
  },
  // 207
  {
    name: 'Soap Suds', dishes: 5, about: 'A big puddle in the middle', tone: 1, pace: 0.9, bowls: 3,
    map: [
      '##KKCCCCC#CC#',
      'S...........#',
      'R..1=====2..#',
      'O..=======..#',
      'R..===P===..X',
      'B..=======..#',
      'A..3=====4..#',
      'E...........#',
      '#####WW######',
    ],
  },
  // 208
  {
    name: 'Otter Bend', dishes: 5, about: 'A river with one bridge', tone: 3, water: true, pace: 0.8,
    map: [
      '#KKCCCBAORRS#',
      '#...........#',
      'C..1.....2..C',
      'C...........C',
      '#~~~~~.~~~~~#',
      '#~~~~~.~~~~~#',
      'E..3.....4..#',
      'X...........#',
      '###WW########',
    ],
  },
  // 209
  {
    name: 'Reading Nooks', dishes: 5, about: 'Corners to tuck things away', tone: 0, pace: 0.95,
    map: [
      '#ROSRKK#CCC##',
      '#..1.....2..#',
      'B.##.....##.#',
      'A.#.......#.#',
      '#...........C',
      'C.#3.....4#.C',
      'C.##.....##.#',
      'E...........X',
      '##WW#########',
    ],
  },
  // 210
  {
    name: 'Fox Path', dishes: 5, about: 'Find the way through the hedges', tone: 2, pace: 0.85,
    map: [
      '#CCCC##CCCKK#',
      '#..1.....2..X',
      '#.###.#.###.B',
      'E.#...#...#.A',
      'S...#...#...#',
      'R.#3..#..4#.#',
      'O.###.#.###.#',
      'R...........#',
      '##WW#########',
    ],
  },
  // 211
  {
    name: 'Splashy Square', dishes: 5, about: 'Puddles everywhere', tone: 4, pace: 0.9, bowls: 3,
    map: [
      '#RRSOCCCCCCC#',
      '#...........E',
      '#.=1=.=.=2=.B',
      '#...........A',
      '#.=.=.P.=.=.K',
      'X...........K',
      '#.=3=.=.=4=.#',
      '#...........#',
      '#######WW####',
    ],
  },
  // 212
  {
    name: 'Crossed Walls', dishes: 5, about: 'Four rooms with open doors', tone: 1, pace: 0.8,
    map: [
      '##CCCCC#KKCC#',
      '#...........E',
      'N..1..#..2..X',
      '#.....#.....#',
      'O.###...###.B',
      'R.....#.....A',
      'S..3..#..4..#',
      'R...........#',
      '#WW##########',
    ],
  },
  // 213
  {
    name: 'Plum Avenue', dishes: 5, about: 'A row of trees down the middle', tone: 3, pace: 0.95,
    map: [
      '##BA#ROSRCCC#',
      '#...........#',
      'E..1.....2..C',
      '#...........C',
      '#.P..P.P..P.K',
      '#...........K',
      '#..3.....4..C',
      '#...........C',
      '###XWW#######',
    ],
  },
  // 214
  {
    name: 'Sky Basket', dishes: 6, about: 'One bridge and a basket', tone: 0, pace: 0.85,
    map: [
      '#KKCC####CCC#',
      'B....#~#....C',
      'A..1.#~#.2..C',
      'R....#~#....#',
      'O...........#',
      'S....#~#....#',
      'R..3.L~L.4..#',
      '#....#~#....#',
      '#XE#######WW#',
    ],
  },
  // 215
  {
    name: 'Kettle Quarter', dishes: 5, about: 'Heat split between two tables', tone: 2, pace: 0.9, bowls: 3,
    map: [
      '##CCCCCKK#CC#',
      '#..1.....2..#',
      '#..##...##..#',
      'E..##...##..B',
      '#...........A',
      '#..##...##..#',
      '#.3RS...RO4.#',
      '#...........#',
      '########X#WW#',
    ],
  },
  // 216
  {
    name: 'Fern Rapids', dishes: 6, about: 'One quick bridge across wide water', tone: 4, water: true, pace: 0.8,
    bridges: [{ along: 'x', x: 1, y: 3, w: 4, h: 2, from: 1, to: 8, speed: 1.6, stop: 1.5 }],
    map: [
      '#KK#CCCCC####',
      'C...........#',
      'C.1.......2.#',
      '~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~',
      '#...........E',
      '#.3...#...4.X',
      '#...........#',
      '#BA##ORRS#WW#',
    ],
  },
  // 217
  {
    name: 'Feast Hall', dishes: 5, about: 'One long table to walk around', tone: 1, pace: 0.95,
    map: [
      '##ROSR#KKCCC#',
      '#...........B',
      '#..1.....2..A',
      'C..#######..#',
      'C..#######..X',
      '#...........#',
      '#..3.....4..C',
      '#...........C',
      '##WW#######E#',
    ],
  },
  // 218
  {
    name: 'Windmill Yard', dishes: 6, about: 'Four lanes meet in the middle', tone: 3, pace: 0.85,
    map: [
      '#CC#CCCKKCC##',
      'B..1.....2..#',
      'A..##...##..#',
      'R..#.....#..#',
      'O...........#',
      'R..#.....#..#',
      'S.3##...##4.#',
      'X...........#',
      '#######WW##E#',
    ],
  },
  // 219
  {
    name: 'Drum Tower', dishes: 5, about: 'Rows of single posts', tone: 0, pace: 0.9, bowls: 3,
    map: [
      '###CCC##CCCC#',
      'B...........K',
      'A.#1#.#.#2#.K',
      'N...........#',
      'R...........#',
      'R.#.#.#.#.#.X',
      'S..3.....4..#',
      'O...........#',
      '##EWW########',
    ],
  },
  // 220
  {
    name: 'Warm Middle', dishes: 6, about: 'The heat is in the middle', tone: 2, pace: 0.8,
    map: [
      '#CCCC##KKCCC#',
      '#...........E',
      '#..1.....2..#',
      '#...........X',
      '#....#R#....#',
      '#....SOR....#',
      '#..3.....4..B',
      '#...........A',
      '####WW#######',
    ],
  },
  // 221
  {
    name: 'Upstairs Downstairs', dishes: 5, about: 'A basket between two floors', tone: 4, pace: 0.9,
    map: [
      '##KKCCCCCCC##',
      '#...........B',
      '#..1.....2..A',
      '#####L####..E',
      '#~~~~~~~~~..R',
      '#####L####..S',
      'X..3.....4..R',
      '#...........O',
      '##########WW#',
    ],
  },
  // 222
  {
    name: 'Hopping Ford', dishes: 6, about: 'Wet stones over the water', tone: 1, water: true, pace: 0.8, bowls: 2,
    map: [
      '#CCKKCCOSRR##',
      'C...........B',
      'C..1.....2..A',
      'C...........E',
      '#~~=~~~~~=~~#',
      '#~~=~~~~~=~~#',
      '#..3.....4..#',
      '#...........X',
      '######WW#####',
    ],
  },
  // 223
  {
    name: 'Pinwheel Place', dishes: 5, about: 'Tables spread like a star', tone: 3, pace: 0.85, bowls: 3,
    map: [
      '#CC#CCC#KKCC#',
      '#..1.....2..B',
      '#..#..#..#..A',
      '#...........X',
      '#.##..P..##.S',
      'E..3.....4..R',
      '#..#..#..#..R',
      '#...........O',
      '########WW###',
    ],
  },
  // 224
  {
    name: 'Puddle Hop', dishes: 6, about: 'Puddles in rows to dash over', tone: 0, pace: 0.75,
    map: [
      '#CCCCKK#CCC##',
      'X..1.....2..#',
      'B===.===.===#',
      'A...........E',
      'O.===.=.===.#',
      'R..3.....4..#',
      'S===.===.===#',
      'R...........#',
      '#####WW######',
    ],
  },
  // 225
  {
    name: 'Spinning Top', dishes: 6, about: 'Narrow in the middle', tone: 2, pace: 0.9, bowls: 3,
    map: [
      '#CCCCC##KKCC#',
      'B..1.....2..#',
      'A..#######..X',
      'R....###....#',
      'R...........#',
      'S..3.###.4..#',
      'O..#######..#',
      'N...........E',
      '#WW##########',
    ],
  },
  // 226
  {
    name: 'Lock Keeper', dishes: 5, about: 'One bridge and a basket', tone: 0, water: true, pace: 0.95,
    map: [
      '##CCC##KKBA##',
      '#.....~.....#',
      '#..1..~..2..X',
      '#....L~L....#',
      'C.....~.....O',
      'C...........R',
      'C..3..~..4..S',
      'C.....~.....R',
      '####E##WW####',
    ],
  },
  // 227
  {
    name: 'Pantry Rapids', dishes: 5, about: 'Two quick bridges that stop for longer', tone: 2, water: true, pace: 0.85,
    bridges: [{ along: 'x', x: 1, y: 4, w: 2, h: 2, from: 1, to: 4, speed: 1.8, stop: 2.5 }, { along: 'x', x: 10, y: 4, w: 2, h: 2, from: 10, to: 7, speed: 1.8, stop: 2.5 }],
    map: [
      '##RROS#BA#E##',
      '#...........#',
      '#.1...#...2.#',
      '#...........X',
      '~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~',
      'C.3.......4.#',
      'C...........#',
      '##WWKKCCCCC##',
    ],
  },
  // 228
  {
    name: 'Kingfisher Bank', dishes: 5, about: 'Two crossings over one stream', tone: 4, water: true, pace: 0.9, bowls: 3,
    map: [
      '#CC#CCCRSRO##',
      'B...........K',
      'A..1.....2..K',
      '#~~.~~~~~.~~#',
      '#...........C',
      'X...........C',
      '#..3..#..4..E',
      '#...........#',
      '###WW########',
    ],
  },
  // 229
  {
    name: 'Cedar Rest', dishes: 5, about: 'Trees at the corners', tone: 1, pace: 0.8,
    map: [
      '##CCCKK#CCCC#',
      'E..1.....2..#',
      'O..P.....P..#',
      'S...........#',
      'R.....#.....#',
      'R..3.....4..#',
      'B..P.....P..#',
      'A...........#',
      '###X####WW###',
    ],
  },
  // 230
  {
    name: 'Picnic Rows', dishes: 5, about: 'Small tables in two rows', tone: 3, pace: 0.95,
    map: [
      '#OSRRKKCCCCC#',
      'C..1.....2..B',
      'C.##.###.##.A',
      '#...........#',
      '#...........#',
      '#.##.###.##.N',
      '#..3.....4..#',
      'E...........#',
      '######WWX####',
    ],
  },
  // 231
  {
    name: 'Campfire Kitchen', dishes: 5, about: 'The heat is in the middle', tone: 0, pace: 0.85,
    map: [
      '#CC#BAKK#CCC#',
      '#...........#',
      '#..1.....2..#',
      '#....RSO....C',
      'X....#R#....C',
      '#...........#',
      'E..3.....4..#',
      '#...........#',
      '####WW#######',
    ],
  },
  // 232
  {
    name: 'Copper Pots', dishes: 5, about: 'Heat split between two tables', tone: 2, pace: 0.9, bowls: 3,
    map: [
      '#CCCCCBAKKCC#',
      '#...........#',
      'E..1.....2..#',
      '#...........#',
      '#.###...###.#',
      '#.RS#...#RO.#',
      '#..3.....4..X',
      '#...........#',
      '####WW#######',
    ],
  },
  // 233
  {
    name: 'Lantern Grove', dishes: 5, about: 'Cooking among the trees', tone: 4, pace: 0.8,
    map: [
      '#CCBACCKKCCC#',
      'O..1.....2..#',
      'R..P..P..P..#',
      'R...........#',
      'S...........#',
      'E..P..P..P..#',
      '#..3.....4..#',
      'X...........#',
      '########WW###',
    ],
  },
  // 234
  {
    name: 'Tasting Bench', dishes: 5, about: 'One long table to walk around', tone: 1, pace: 0.95,
    map: [
      '#SORRCCKKCCC#',
      '#...........E',
      'C..1.....2..#',
      'C...........B',
      '#..#######..A',
      '#..#######..#',
      '#..3.....4..#',
      '#...........#',
      '#####WW####X#',
    ],
  },
  // 235
  {
    name: 'Hillside Kitchen', dishes: 5, about: 'Counters on the slant', tone: 3, pace: 0.85,
    map: [
      '##CCBAKKCCC##',
      '#..1........#',
      '#.##.....2..#',
      '#...##......#',
      '#.....##....O',
      'C.......##..R',
      'C..3.....4#.S',
      '#...........R',
      '###E#X###WW##',
    ],
  },
  // 236
  {
    name: 'Pebble Island', dishes: 5, about: 'An island in the water', tone: 0, water: true, pace: 0.9, bowls: 3,
    map: [
      '#CC#KKCCCBA##',
      '#..1.....2..#',
      '#.~~~...~~~.X',
      '#.~.......~.R',
      '#.~..###..~.O',
      '#.~3.....4~.S',
      'C.~~~...~~~.R',
      'C...........#',
      '########WW#E#',
    ],
  },
  // 237
  {
    name: 'Rainwater Row', dishes: 6, about: 'Puddles in rows to dash over', tone: 2, pace: 0.8,
    map: [
      '#CCCKKCC#CC##',
      'S..1.....2..#',
      'R===.===.===#',
      'O...........#',
      'R.===.=.===.X',
      'B..3.....4..#',
      'A===.===.===#',
      'N...........#',
      '#WWE#########',
    ],
  },
  // 238
  {
    name: 'Switchback Lane', dishes: 5, about: 'Zigzag from side to side', tone: 4, pace: 0.95,
    map: [
      '#KKCRRSOCCCC#',
      '#..1........#',
      '#########2..B',
      '#...........A',
      'C...........#',
      'C...#########',
      '#..3.....4..X',
      'E...........#',
      '########WW###',
    ],
  },
  // 239
  {
    name: 'Quiet Corners', dishes: 6, about: 'Corners to tuck things away', tone: 1, pace: 0.85,
    map: [
      '##RROS#CCCKK#',
      'X..1.....2..#',
      '#.##.....##.C',
      '#.#.......#.C',
      '#...........C',
      'E.#3.....4#.C',
      '#.##.....##.B',
      '#...........A',
      '######WW#####',
    ],
  },
  // 240
  {
    name: 'Procession Bridges', dishes: 5, about: 'Two wide bridges, two rivers', tone: 3, water: true, pace: 0.9, bowls: 3,
    bridges: [{ along: 'y', x: 3, y: 5, w: 2, h: 3, from: 5, to: 1 }, { along: 'y', x: 8, y: 1, w: 2, h: 3, from: 1, to: 5 }],
    map: [
      '###~~KK#~~CC#',
      '#..~~...~~..#',
      'E.1~~...~~2.#',
      'R..~~...~~..C',
      'S..~~...~~..C',
      'R..~~...~~..C',
      'O.3~~...~~4.C',
      '#..~~...~~..C',
      '#WW~~XBA~~###',
    ],
  },
  // 241
  {
    name: 'Bell Court', dishes: 6, about: 'Rows of single posts', tone: 0, pace: 0.8,
    map: [
      '#CCCKKOSRRCC#',
      '#...........B',
      '#.#1#.#.#2#.A',
      '#...........#',
      '#...........#',
      'E.#.#.#.#.#.#',
      'C..3.....4..#',
      'C...........#',
      '##X######WW##',
    ],
  },
  // 242
  {
    name: 'Flooded Court', dishes: 5, about: 'Wet paths between dry corners', tone: 2, pace: 0.95,
    map: [
      '##KKCCCCCCC##',
      '#..1.===.2..R',
      '#.##.===.##.R',
      '#.##.===.##.S',
      '#===========O',
      '#.##.===.##.B',
      '#.##3===4##.A',
      '#....===....X',
      '####E####WW##',
    ],
  },
  // 243
  {
    name: 'Signpost Square', dishes: 6, about: 'Four lanes meet in the middle', tone: 4, pace: 0.85,
    map: [
      '#BAKKSORRCCC#',
      '#..1.....2..#',
      'C..##...##..#',
      'C..#.....#..E',
      'X...........#',
      'C..#.....#..#',
      'C.3##...##4.#',
      '#...........#',
      '########WW###',
    ],
  },
  // 244
  {
    name: 'Rabbit Run', dishes: 5, about: 'Find the way through the hedges', tone: 1, pace: 0.85, bowls: 3,
    map: [
      '#CCCRORSKKCC#',
      'X..1.....2..N',
      '#.###.#.###.B',
      'C.#...#...#.A',
      'C...#...#...E',
      '#.#3..#..4#.#',
      '#.###.#.###.#',
      '#...........#',
      '######WW#####',
    ],
  },
  // 245
  {
    name: 'Wet Crossing', dishes: 6, about: 'Wet stones across the stream', tone: 3, water: true, pace: 0.75,
    map: [
      '##CCC###CCKK#',
      '#....~~~....X',
      '#..1.===.2..S',
      '#....~~~....R',
      'C....~~~....R',
      'C....~~~....O',
      'E..3.===.4..B',
      '#....~~~....A',
      '#########WW##',
    ],
  },
  // 246
  {
    name: 'Bubble Yard', dishes: 5, about: 'A big puddle in the middle', tone: 0, pace: 0.9,
    map: [
      '#CCCKKRSROCC#',
      '#...........#',
      'B..1=====2..C',
      'A..=======..C',
      'E..===P===..#',
      '#..=======..#',
      '#..3=====4..#',
      'X...........#',
      '####WW#######',
    ],
  },
  // 247
  {
    name: 'Garden Walk', dishes: 6, about: 'Go around the big bend', tone: 2, pace: 0.8, bowls: 2,
    map: [
      '#CCCKK##CCCC#',
      '#..1.....2..X',
      '#..#######..S',
      '#..#.....#..R',
      '#..#.....#..R',
      '#..#.....#..O',
      '#..3.....4..B',
      '#...........A',
      '########WWE##',
    ],
  },
  // 248
  {
    name: 'Raft Crossing', dishes: 5, about: 'Two streams to cross', tone: 4, water: true, pace: 0.85, bowls: 3,
    map: [
      '#BA#KKCCC#CC#',
      'X..~.....~..#',
      '#.1~....2~..C',
      'E...........C',
      'O..~.....~..#',
      'R..~.....~..#',
      'S..3.....4..#',
      'R..~.....~..#',
      '#######WW####',
    ],
  },
  // 249
  {
    name: 'Salmon Run', dishes: 6, about: 'A river with one bridge', tone: 1, water: true, pace: 0.75,
    map: [
      '##KKCCRSORCC#',
      'B...........#',
      'A..1.....2..#',
      '#~~~~~.~~~~~#',
      '#~~~~~.~~~~~#',
      'C...........E',
      'C..3.....4..#',
      'C...........#',
      '#X#####WW####',
    ],
  },
  // 250
  {
    name: 'Rope Ferry', dishes: 6, about: 'Two bridges and a basket', tone: 3, water: true, pace: 0.9, bowls: 3,
    map: [
      '#CCBA###KKCC#',
      'C....~~~....X',
      'C..1.....2..N',
      'C....~~~....R',
      '#....L~L....O',
      '#....~~~....R',
      '#..3.....4..S',
      'E....~~~....#',
      '###WW########',
    ],
  },
];
