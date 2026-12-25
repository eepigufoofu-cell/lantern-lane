export type FoodName = 
  | 'greens' | 'tomato' | 'mushroom' | 'pumpkin' | 'corn' | 'egg' | 'noodles' | 'wrapper'
  | 'dumpling' | 'soup' | 'tomatosoup' | 'mushsoup'
  | 'fish' | 'shrimp' | 'squid' | 'seaweed' | 'rice' | 'lemon' | 'clam' | 'bread'
  | 'cheese' | 'sausage' | 'onion' | 'potato' | 'carrot' | 'beans' | 'dough' | 'chicken'
  | 'pineapple' | 'mango' | 'pepper' | 'sweetpotato' | 'banana' | 'tofu' | 'ricecake' | 'bun'
  | 'seaweedsoup' | 'onionsoup' | 'potatosoup' | 'peppersoup'
  | 'apple' | 'strawberry' | 'orange' | 'kiwi' | 'watermelon' | 'pear' | 'peach' | 'blueberry'
  | 'batter' | 'chocolate' | 'icecream' | 'cherry' | 'custard' | 'marshmallow' | 'cookiedough' | 'cookie'
  | 'mochi' | 'taro' | 'lotus' | 'pearls' | 'riceball' | 'lychee' | 'tea' | 'pastry'
  | 'mooncake' | 'tortilla' | 'avocado' | 'chili' | 'beef' | 'blackbean' | 'lime' | 'tamale'
  | 'zucchini' | 'pasta' | 'basil' | 'meatball' | 'eggplant' | 'garlic' | 'artichoke' | 'mozzarella'
  | 'pizza' | 'pastasheet' | 'ravioli' | 'turkey' | 'chestnut' | 'cranberry' | 'sprout' | 'gingerdough'
  | 'plumpudding' | 'redcabbage' | 'candycane' | 'berrysoup' | 'cocoasoup' | 'tarosoup' | 'chilisoup' | 'garlicsoup'
  | 'cranberrysoup';
/** How far food has been prepared. A `half` soup is a pot still waiting for its second helping. */
export type Prep = 'half' | 'raw' | 'chopped' | 'grilled' | 'cooked' | 'burnt';

/** `by` lists the players who worked on it, which decides whether a dish charges the lantern. */
export interface Food { kind: 'food'; food: FoodName; prep: Prep; by: string[] }
export interface Bowl { kind: 'bowl'; contents: Food[]; by: string[] }
/** The kitchen's one fire extinguisher. It is carried like food and never used up. */
export interface Extinguisher { kind: 'extinguisher' }
export type Item = Food | Bowl | Extinguisher;

export type TileType =
  | 'floor' | 'counter' | 'crate' | 'board' | 'grill' | 'stove' | 'steamer' | 'sink'
  | 'rack' | 'window' | 'bin' | 'tree' | 'crank' | 'basket' | 'gap';

export interface Tile {
  type: TileType;
  col: number;
  row: number;
  /** What a crate dispenses. */
  food?: FoodName;
  item: Item | null;
  /** A puddle, which slows walking but not dashing. */
  wet?: boolean;
  /** Seconds of chopping, washing or spraying done, or seconds the food has spent on the heat. */
  progress: number;
  /** On fire, and unusable until put out with the extinguisher. */
  flare: boolean;
}

/** A stretch of planks that slides along a river, stopping for a moment at each end. Cooks on it ride along. */
export interface Bridge {
  /** Which way it slides, its top left corner, and its size. It always reaches from bank to bank. */
  along: 'x' | 'y'; x: number; y: number; w: number; h: number;
  /** The ends of its run, for the corner that moves. */
  from: number; to: number;
  /** Tiles a second, and how long it stops at each end. */
  speed: number; stop: number;
  /** Which end it is heading for, and seconds left before it sets off. */
  dir: 1 | -1; wait: number;
}

/** Buttons held by one player. The engine detects presses itself. */
export interface Input { x: number; y: number; grab: boolean; work: boolean; dash: boolean; light: boolean }

export interface Player {
  id: string;
  cook: number;
  x: number; y: number;
  /** Unit vector of the direction faced. */
  fx: number; fy: number;
  held: Item | null;
  dashLeft: number;
  dashWait: number;
  working: boolean;
  /** How far a throw being aimed would go, in tiles, or 0 when not aiming. */
  aim: number;
  prevGrab: boolean;
  prevWork: boolean;
  prevDash: boolean;
  prevLight: boolean;
  /** Lost connection: stands aside, blocks nobody and does nothing. */
  away: boolean;
}

export type RecipeId = 
  | 'garden' | 'skewers' | 'soup' | 'dumplings' | 'corn' | 'platter' | 'lanternsalad'
  | 'tomatosoup' | 'mushsoup' | 'noodles' | 'egg' | 'eggnoodles'
  | 'seasalad' | 'ricebowl' | 'fish' | 'lemonfish' | 'shrimp' | 'seaweedsoup' | 'clams' | 'lemonclams'
  | 'shrimprice' | 'squid' | 'harbourgrill' | 'fishrice' | 'cheesetoast' | 'sausage' | 'sandwich' | 'onionsoup'
  | 'potatosoup' | 'carrots' | 'crunchsalad' | 'buns' | 'beans' | 'beantoast' | 'farmplate' | 'bigtoastie'
  | 'chicken' | 'sunnychicken' | 'fruitbowl' | 'peppersoup' | 'sweetpotato' | 'banana' | 'bananasplit' | 'tofu'
  | 'peppertofu' | 'ricecakes' | 'spicycakes' | 'feast'
  | 'fruitplatter' | 'kiwicup' | 'sunrise' | 'bakedapple' | 'peach' | 'pear' | 'berrysoup' | 'peachberry'
  | 'orangepear' | 'blueberries' | 'appleblue' | 'orchard' | 'pancakes' | 'berrypancakes' | 'cherryice' | 'sundae'
  | 'cocoa' | 'pudding' | 'cherrypudding' | 'cookie' | 'marshmallow' | 'campfire' | 'cookieice' | 'royale'
  | 'mochi' | 'lycheemochi' | 'tarosoup' | 'taro' | 'lotus' | 'riceball' | 'greentea' | 'teatime'
  | 'pearls' | 'mooncake' | 'lotusrice' | 'teatray' | 'guacamole' | 'tortilla' | 'beeftaco' | 'avotaco'
  | 'chilisoup' | 'tamale' | 'limetamale' | 'blackbeans' | 'burritobowl' | 'zucchini' | 'greenbeans' | 'chilibeef'
  | 'basilpasta' | 'meatballpasta' | 'meatballs' | 'eggplant' | 'garlicsoup' | 'ravioli' | 'artichoke' | 'mozzasalad'
  | 'pizza' | 'basilpizza' | 'melanzane' | 'piazza' | 'turkey' | 'chestnuts' | 'cranberrypunch' | 'sprouts'
  | 'gingerbread' | 'plumpudding' | 'redcabbage' | 'turkeyberry' | 'nutsprouts' | 'candypudding' | 'candyginger' | 'winterfeast';
/** A key of LEVELS, where the stages are listed in playing order. */
export type LevelId = string;
/** `left` is how many of its `patience` seconds an order will still wait. */
export interface Order { id: number; recipe: RecipeId; left: number; patience: number }

export type GameEvent =
  | { type: 'pickup' | 'putdown' | 'chop' | 'chopped' | 'sizzle' | 'cooked' | 'burnt' | 'bin' | 'dash' | 'refused' | 'flare' | 'doused' | 'spray' | 'splash' | 'washed' | 'creak' | 'awning' | 'sent' | 'throw' | 'caught'; x: number; y: number }
  | { type: 'served'; x: number; y: number; points: number }
  | { type: 'neworder' | 'expired' | 'go' | 'over' | 'hurry' | 'charged' | 'lit' | 'rain' | 'dry' };

/** Food in the air: where it is, which way it is going, how far it has come and can go, and who threw it. */
export interface Flying { item: Food; x: number; y: number; fx: number; fy: number; gone: number; reach: number; by: string }

/** The complete game. Plain JSON, so it can be sent over a network or saved as it is. */
export interface State {
  version: 8;
  level: LevelId;
  menu: RecipeId[];
  phase: 'countdown' | 'playing' | 'over';
  countdown: number;
  timeLeft: number;
  cols: number;
  rows: number;
  tiles: Tile[];
  bridges: Bridge[];
  players: Player[];
  flying: Flying[];
  orders: Order[];
  /** The last two dishes ordered. */
  recent: RecipeId[];
  nextOrderIn: number;
  nextOrderId: number;
  cleanBowls: number;
  dirtyBowls: number;
  /** Seconds until each used bowl is back at the sink. */
  returning: number[];
  /** Lantern charge from 0 to 1, and seconds of light left. */
  charge: number;
  lit: number;
  /** Weather, on the stage that has it (elsewhere rainIn is -1): seconds until rain, seconds of rain left, and whether the awning is out. */
  rainIn: number;
  rainLeft: number;
  awning: boolean;
  score: number;
  served: number;
  missed: number;
  tips: number;
  rng: number;
  events: GameEvent[];
}
