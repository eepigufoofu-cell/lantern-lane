import type { Bowl, Food, FoodName, LevelId, RecipeId, TileType } from './types';

export const STEP = 1 / 60;

/** How many cooks there are to choose from. */
export const COOKS = 12;

export const RULES = {
  /** Moving bridges: tiles a second, and how long they wait at each end, unless a stage says otherwise. */
  bridgeSpeed: 1.1, bridgeWait: 2,
  roundSeconds: 180,
  /** When the music speeds up and the clock turns red. */
  hurrySeconds: 30,
  countdownSeconds: 6,
  walkSpeed: 4.2,
  puddleSpeed: 0.55,
  dashSpeed: 11,
  dashSeconds: 0.16,
  dashRecharge: 1,
  cookRadius: 0.32,
  reach: 0.62,
  /** A tap throws food this many tiles, and holding the button for this many seconds the most. */
  throwNear: 2,
  throwReach: 5,
  throwSeconds: 0.9,
  /** Tiles that thrown food covers in a second. */
  throwSpeed: 11,
  catchReach: 0.6,
  chopSeconds: 2,
  washSeconds: 3,
  cookSeconds: 8,
  burnSeconds: 14,
  burnWarning: 3,
  flareSeconds: 24,
  spraySeconds: 1.5,
  crankSeconds: 1.5,
  sendSeconds: 1,
  firstRain: 25,
  rainSeconds: 15,
  drySeconds: 30,
  lanternStep: 0.25,
  lanternSeconds: 10,
  lanternSpeed: 2,
  bowls: 4,
  bowlReturnSeconds: 8,
  /** The list always fills back up to `minOrders`, and grows to `maxOrders` as time passes. */
  minOrders: 3,
  maxOrders: 4,
  maxTip: 10,
  expiredPenalty: 10,
  /** While the list is short, the next order comes at least this soon. */
  refillSeconds: 0.5,
};

/** Indexed by player count minus one. */
export const ORDER_GAP = [28, 18, 13, 10];
/** Seconds an order waits, also by player count: long enough for a team to work through a full list. Rush stages scale it down. */
export const PATIENCE = [120, 95, 80, 75];
/** Points for 1, 2 and 3 stars when playing alone, and how much more a bigger team needs. */
const SOLO_STARS = [60, 130, 200];
const TEAM = [1, 1.25, 1.65, 2.1];
export const starPoints = (_level: LevelId, players: number) =>
  SOLO_STARS.map(p => Math.round((p * TEAM[players - 1]) / 10) * 10);

/** `needs` is what the bowl must hold, `crates` what it is made from, and `uses` the stations on the way. */
export interface Recipe { id: RecipeId; name: string; points: number; needs: string[]; crates: FoodName[]; uses: TileType[]; how: string; /** Which of the DISH_SETS it belongs to. */ set: number }
/** Every 25 stages bring a new set of dishes. */
export const DISH_SETS = ['Night market', 'Harbour supper', 'Corner bakery', 'Festival feast',
  'Orchard platter', 'Sweet parlour', 'Tea garden', 'Fiesta corner', 'Pasta piazza', 'Winter table'];
const dish = (id: RecipeId, name: string, points: number, needs: string[], crates: FoodName[], uses: TileType[], how: string, set = 0): Recipe =>
  ({ id, name, points, needs, crates, uses, how, set });

export const RECIPES: Record<RecipeId, Recipe> = {
  garden: dish('garden', 'Garden bowl', 20, ['greens:chopped', 'tomato:chopped'], ['greens', 'tomato'], ['board'], 'Chop greens and tomato.'),
  corn: dish('corn', 'Grilled corn', 20, ['corn:grilled'], ['corn'], ['grill'], 'Grill corn whole.'),
  skewers: dish('skewers', 'Mushroom skewers', 25, ['mushroom:grilled'], ['mushroom'], ['board', 'grill'], 'Chop a mushroom, then grill it.'),
  platter: dish('platter', 'Grill platter', 45, ['corn:grilled', 'mushroom:grilled'], ['corn', 'mushroom'], ['board', 'grill'], 'Grill corn and a chopped mushroom.'),
  lanternsalad: dish('lanternsalad', 'Lantern salad', 45, ['greens:chopped', 'tomato:chopped', 'corn:grilled'], ['greens', 'tomato', 'corn'], ['board', 'grill'], 'Chop greens and tomato, and add grilled corn.'),
  soup: dish('soup', 'Pumpkin soup', 35, ['soup:cooked'], ['pumpkin'], ['board', 'stove'], 'Chop 2 pumpkins and boil them.'),
  tomatosoup: dish('tomatosoup', 'Tomato soup', 35, ['tomatosoup:cooked'], ['tomato'], ['board', 'stove'], 'Chop 2 tomatoes and boil them.'),
  mushsoup: dish('mushsoup', 'Mushroom soup', 35, ['mushsoup:cooked'], ['mushroom'], ['board', 'stove'], 'Chop 2 mushrooms and boil them.'),
  noodles: dish('noodles', 'Green noodles', 35, ['noodles:cooked', 'greens:chopped'], ['noodles', 'greens'], ['board', 'stove'], 'Boil noodles and add chopped greens.'),
  egg: dish('egg', 'Steamed egg', 20, ['egg:cooked'], ['egg'], ['steamer'], 'Steam an egg.'),
  eggnoodles: dish('eggnoodles', 'Egg noodles', 45, ['noodles:cooked', 'egg:cooked'], ['noodles', 'egg'], ['stove', 'steamer'], 'Boil noodles and add a steamed egg.'),
  dumplings: dish('dumplings', 'Steamed dumplings', 40, ['dumpling:cooked'], ['mushroom', 'wrapper'], ['board', 'steamer'], 'Chop a mushroom, wrap it, then steam.'),

  // Harbour supper
  seasalad: dish('seasalad', 'Sea salad', 45, ['seaweed:chopped', 'lemon:chopped', 'shrimp:grilled'], ['seaweed', 'lemon', 'shrimp'], ['board', 'grill'], 'Chop seaweed and lemon, and add a grilled shrimp.', 1),
  ricebowl: dish('ricebowl', 'Seaweed rice', 35, ['rice:cooked', 'seaweed:chopped'], ['rice', 'seaweed'], ['board', 'stove'], 'Boil rice and add chopped seaweed.', 1),
  fish: dish('fish', 'Grilled fish', 25, ['fish:grilled'], ['fish'], ['board', 'grill'], 'Chop a fish, then grill it.', 1),
  lemonfish: dish('lemonfish', 'Lemon fish', 40, ['fish:grilled', 'lemon:chopped'], ['fish', 'lemon'], ['board', 'grill'], 'Grill a chopped fish and add chopped lemon.', 1),
  shrimp: dish('shrimp', 'Sizzling shrimp', 20, ['shrimp:grilled'], ['shrimp'], ['grill'], 'Grill a shrimp whole.', 1),
  seaweedsoup: dish('seaweedsoup', 'Seaweed soup', 35, ['seaweedsoup:cooked'], ['seaweed'], ['board', 'stove'], 'Chop 2 seaweeds and boil them.', 1),
  clams: dish('clams', 'Steamed clams', 20, ['clam:cooked'], ['clam'], ['steamer'], 'Steam a clam.', 1),
  lemonclams: dish('lemonclams', 'Lemon clams', 35, ['clam:cooked', 'lemon:chopped'], ['clam', 'lemon'], ['board', 'steamer'], 'Steam a clam and add chopped lemon.', 1),
  shrimprice: dish('shrimprice', 'Shrimp rice', 45, ['shrimp:grilled', 'rice:cooked'], ['shrimp', 'rice'], ['grill', 'stove'], 'Grill a shrimp and boil rice.', 1),
  squid: dish('squid', 'Squid rings', 25, ['squid:grilled'], ['squid'], ['board', 'grill'], 'Chop a squid, then grill it.', 1),
  harbourgrill: dish('harbourgrill', 'Harbour grill', 50, ['fish:grilled', 'squid:grilled'], ['fish', 'squid'], ['board', 'grill'], 'Chop a fish and a squid, and grill both.', 1),
  fishrice: dish('fishrice', 'Fish rice', 50, ['fish:grilled', 'rice:cooked'], ['fish', 'rice'], ['board', 'grill', 'stove'], 'Grill a chopped fish and boil rice.', 1),

  // Corner bakery
  cheesetoast: dish('cheesetoast', 'Cheese toast', 35, ['bread:grilled', 'cheese:chopped'], ['bread', 'cheese'], ['board', 'grill'], 'Grill bread and add chopped cheese.', 2),
  sausage: dish('sausage', 'Grilled sausage', 20, ['sausage:grilled'], ['sausage'], ['grill'], 'Grill a sausage whole.', 2),
  sandwich: dish('sandwich', 'Sausage sandwich', 45, ['bread:grilled', 'sausage:grilled'], ['bread', 'sausage'], ['grill'], 'Grill bread and a sausage.', 2),
  onionsoup: dish('onionsoup', 'Onion soup', 35, ['onionsoup:cooked'], ['onion'], ['board', 'stove'], 'Chop 2 onions and boil them.', 2),
  potatosoup: dish('potatosoup', 'Potato soup', 35, ['potatosoup:cooked'], ['potato'], ['board', 'stove'], 'Chop 2 potatoes and boil them.', 2),
  carrots: dish('carrots', 'Sweet carrots', 25, ['carrot:cooked'], ['carrot'], ['board', 'steamer'], 'Chop a carrot, then steam it.', 2),
  crunchsalad: dish('crunchsalad', 'Crunchy salad', 20, ['carrot:chopped', 'onion:chopped'], ['carrot', 'onion'], ['board'], 'Chop a carrot and an onion.', 2),
  buns: dish('buns', 'Stuffed buns', 40, ['bun:cooked'], ['carrot', 'dough'], ['board', 'steamer'], 'Chop a carrot, wrap it in dough, then steam.', 2),
  beans: dish('beans', 'Warm beans', 20, ['beans:cooked'], ['beans'], ['stove'], 'Boil beans.', 2),
  beantoast: dish('beantoast', 'Beans on toast', 45, ['beans:cooked', 'bread:grilled'], ['beans', 'bread'], ['grill', 'stove'], 'Boil beans and grill bread.', 2),
  farmplate: dish('farmplate', 'Farm plate', 45, ['sausage:grilled', 'beans:cooked'], ['sausage', 'beans'], ['grill', 'stove'], 'Grill a sausage and boil beans.', 2),
  bigtoastie: dish('bigtoastie', 'Big toastie', 45, ['bread:grilled', 'cheese:chopped', 'onion:chopped'], ['bread', 'cheese', 'onion'], ['board', 'grill'], 'Grill bread, and add chopped cheese and onion.', 2),

  // Festival feast
  chicken: dish('chicken', 'Chicken skewers', 25, ['chicken:grilled'], ['chicken'], ['board', 'grill'], 'Chop chicken, then grill it.', 3),
  sunnychicken: dish('sunnychicken', 'Pineapple chicken', 45, ['chicken:grilled', 'pineapple:chopped'], ['chicken', 'pineapple'], ['board', 'grill'], 'Grill chopped chicken and add chopped pineapple.', 3),
  fruitbowl: dish('fruitbowl', 'Fruit bowl', 20, ['mango:chopped', 'pineapple:chopped'], ['mango', 'pineapple'], ['board'], 'Chop a mango and a pineapple.', 3),
  peppersoup: dish('peppersoup', 'Pepper soup', 35, ['peppersoup:cooked'], ['pepper'], ['board', 'stove'], 'Chop 2 peppers and boil them.', 3),
  sweetpotato: dish('sweetpotato', 'Sweet potato', 20, ['sweetpotato:cooked'], ['sweetpotato'], ['steamer'], 'Steam a sweet potato.', 3),
  banana: dish('banana', 'Grilled banana', 20, ['banana:grilled'], ['banana'], ['grill'], 'Grill a banana.', 3),
  bananasplit: dish('bananasplit', 'Mango banana', 35, ['banana:grilled', 'mango:chopped'], ['banana', 'mango'], ['board', 'grill'], 'Grill a banana and add chopped mango.', 3),
  tofu: dish('tofu', 'Silky tofu', 25, ['tofu:cooked'], ['tofu'], ['board', 'steamer'], 'Chop tofu, then steam it.', 3),
  peppertofu: dish('peppertofu', 'Pepper tofu', 40, ['tofu:cooked', 'pepper:chopped'], ['tofu', 'pepper'], ['board', 'steamer'], 'Steam chopped tofu and add chopped pepper.', 3),
  ricecakes: dish('ricecakes', 'Rice cakes', 20, ['ricecake:cooked'], ['ricecake'], ['stove'], 'Boil rice cakes.', 3),
  spicycakes: dish('spicycakes', 'Spicy rice cakes', 35, ['ricecake:cooked', 'pepper:chopped'], ['ricecake', 'pepper'], ['board', 'stove'], 'Boil rice cakes and add chopped pepper.', 3),
  feast: dish('feast', 'Lantern feast', 65, ['chicken:grilled', 'ricecake:cooked', 'mango:chopped'], ['chicken', 'ricecake', 'mango'], ['board', 'grill', 'stove'], 'Grill chopped chicken, boil rice cakes and add chopped mango.', 3),

  // Orchard platter
  fruitplatter: dish('fruitplatter', 'Fruit platter', 40, ['watermelon:chopped', 'kiwi:chopped', 'orange:chopped'], ['watermelon', 'kiwi', 'orange'], ['board'], 'Chop watermelon, kiwi and orange.', 4),
  kiwicup: dish('kiwicup', 'Berry kiwi cup', 20, ['strawberry:chopped', 'kiwi:chopped'], ['strawberry', 'kiwi'], ['board'], 'Chop strawberries and a kiwi.', 4),
  sunrise: dish('sunrise', 'Sunrise melon', 20, ['watermelon:chopped', 'orange:chopped'], ['watermelon', 'orange'], ['board'], 'Chop watermelon and an orange.', 4),
  bakedapple: dish('bakedapple', 'Baked apple', 25, ['apple:grilled'], ['apple'], ['board', 'grill'], 'Chop an apple, then grill it.', 4),
  peach: dish('peach', 'Grilled peach', 20, ['peach:grilled'], ['peach'], ['grill'], 'Grill a peach.', 4),
  pear: dish('pear', 'Honey pear', 20, ['pear:cooked'], ['pear'], ['steamer'], 'Steam a pear.', 4),
  berrysoup: dish('berrysoup', 'Berry compote', 35, ['berrysoup:cooked'], ['strawberry'], ['board', 'stove'], 'Chop 2 strawberries and boil them.', 4),
  peachberry: dish('peachberry', 'Peaches and berries', 35, ['peach:grilled', 'strawberry:chopped'], ['peach', 'strawberry'], ['board', 'grill'], 'Grill a peach and add chopped strawberries.', 4),
  orangepear: dish('orangepear', 'Orange pear', 35, ['pear:cooked', 'orange:chopped'], ['pear', 'orange'], ['board', 'steamer'], 'Steam a pear and add chopped orange.', 4),
  blueberries: dish('blueberries', 'Warm blueberries', 20, ['blueberry:cooked'], ['blueberry'], ['stove'], 'Boil blueberries.', 4),
  appleblue: dish('appleblue', 'Apple and blueberry', 50, ['apple:grilled', 'blueberry:cooked'], ['apple', 'blueberry'], ['board', 'grill', 'stove'], 'Grill chopped apple and boil blueberries.', 4),
  orchard: dish('orchard', 'Orchard feast', 60, ['peach:grilled', 'pear:cooked', 'kiwi:chopped'], ['peach', 'pear', 'kiwi'], ['board', 'grill', 'steamer'], 'Grill a peach, steam a pear and add chopped kiwi.', 4),

  // Sweet parlour
  pancakes: dish('pancakes', 'Fluffy pancakes', 20, ['batter:grilled'], ['batter'], ['grill'], 'Grill pancake batter.', 5),
  berrypancakes: dish('berrypancakes', 'Berry pancakes', 35, ['batter:grilled', 'strawberry:chopped'], ['batter', 'strawberry'], ['board', 'grill'], 'Grill pancakes and add chopped strawberries.', 5),
  cherryice: dish('cherryice', 'Cherry ice cream', 20, ['icecream:chopped', 'cherry:chopped'], ['icecream', 'cherry'], ['board'], 'Scoop ice cream and chop cherries on the board.', 5),
  sundae: dish('sundae', 'Chocolate sundae', 40, ['icecream:chopped', 'chocolate:chopped', 'strawberry:chopped'], ['icecream', 'chocolate', 'strawberry'], ['board'], 'Scoop ice cream, and chop chocolate and strawberries.', 5),
  cocoa: dish('cocoa', 'Hot chocolate', 35, ['cocoasoup:cooked'], ['chocolate'], ['board', 'stove'], 'Chop 2 bars of chocolate and boil them.', 5),
  pudding: dish('pudding', 'Caramel pudding', 20, ['custard:cooked'], ['custard'], ['steamer'], 'Steam a custard.', 5),
  cherrypudding: dish('cherrypudding', 'Cherry pudding', 35, ['custard:cooked', 'cherry:chopped'], ['custard', 'cherry'], ['board', 'steamer'], 'Steam a custard and add chopped cherries.', 5),
  cookie: dish('cookie', 'Chocolate cookie', 40, ['cookie:grilled'], ['chocolate', 'cookiedough'], ['board', 'grill'], 'Chop chocolate, fold it into cookie dough, then grill.', 5),
  marshmallow: dish('marshmallow', 'Toasted marshmallows', 20, ['marshmallow:grilled'], ['marshmallow'], ['grill'], 'Grill marshmallows.', 5),
  campfire: dish('campfire', 'Campfire pancakes', 45, ['batter:grilled', 'marshmallow:grilled'], ['batter', 'marshmallow'], ['grill'], 'Grill pancakes and marshmallows.', 5),
  cookieice: dish('cookieice', 'Cookie and ice cream', 55, ['cookie:grilled', 'icecream:chopped'], ['chocolate', 'cookiedough', 'icecream'], ['board', 'grill'], 'Make a chocolate cookie and add a scoop of ice cream.', 5),
  royale: dish('royale', 'Pancake royale', 45, ['batter:grilled', 'icecream:chopped', 'cherry:chopped'], ['batter', 'icecream', 'cherry'], ['board', 'grill'], 'Grill pancakes, and add scooped ice cream and chopped cherries.', 5),

  // Tea garden
  mochi: dish('mochi', 'Steamed mochi', 20, ['mochi:cooked'], ['mochi'], ['steamer'], 'Steam mochi.', 6),
  lycheemochi: dish('lycheemochi', 'Lychee mochi', 35, ['mochi:cooked', 'lychee:chopped'], ['mochi', 'lychee'], ['board', 'steamer'], 'Steam mochi and add chopped lychee.', 6),
  tarosoup: dish('tarosoup', 'Sweet taro soup', 35, ['tarosoup:cooked'], ['taro'], ['board', 'stove'], 'Chop 2 taros and boil them.', 6),
  taro: dish('taro', 'Taro bites', 25, ['taro:cooked'], ['taro'], ['board', 'steamer'], 'Chop a taro, then steam it.', 6),
  lotus: dish('lotus', 'Lotus crisps', 25, ['lotus:grilled'], ['lotus'], ['board', 'grill'], 'Chop a lotus root, then grill it.', 6),
  riceball: dish('riceball', 'Toasted rice ball', 20, ['riceball:grilled'], ['riceball'], ['grill'], 'Grill a rice ball.', 6),
  greentea: dish('greentea', 'Green tea', 20, ['tea:cooked'], ['tea'], ['stove'], 'Boil tea leaves.', 6),
  teatime: dish('teatime', 'Tea and mochi', 45, ['tea:cooked', 'mochi:cooked'], ['tea', 'mochi'], ['stove', 'steamer'], 'Boil tea leaves and steam mochi.', 6),
  pearls: dish('pearls', 'Lychee pearls', 35, ['pearls:cooked', 'lychee:chopped'], ['pearls', 'lychee'], ['board', 'stove'], 'Boil tapioca pearls and add chopped lychee.', 6),
  mooncake: dish('mooncake', 'Mooncake', 40, ['mooncake:grilled'], ['taro', 'pastry'], ['board', 'grill'], 'Chop a taro, wrap it in pastry, then grill.', 6),
  lotusrice: dish('lotusrice', 'Lotus rice ball', 50, ['lotus:grilled', 'riceball:grilled'], ['lotus', 'riceball'], ['board', 'grill'], 'Grill chopped lotus root and a rice ball.', 6),
  teatray: dish('teatray', 'Garden tray', 60, ['riceball:grilled', 'taro:cooked', 'lychee:chopped'], ['riceball', 'taro', 'lychee'], ['board', 'grill', 'steamer'], 'Grill a rice ball, steam chopped taro and add chopped lychee.', 6),

  // Fiesta corner
  guacamole: dish('guacamole', 'Guacamole', 20, ['avocado:chopped', 'lime:chopped'], ['avocado', 'lime'], ['board'], 'Chop an avocado and a lime.', 7),
  tortilla: dish('tortilla', 'Warm tortilla', 20, ['tortilla:grilled'], ['tortilla'], ['grill'], 'Grill a tortilla.', 7),
  beeftaco: dish('beeftaco', 'Beef taco', 50, ['tortilla:grilled', 'beef:grilled'], ['tortilla', 'beef'], ['board', 'grill'], 'Grill a tortilla and chopped beef.', 7),
  avotaco: dish('avotaco', 'Avocado taco', 35, ['tortilla:grilled', 'avocado:chopped'], ['tortilla', 'avocado'], ['board', 'grill'], 'Grill a tortilla and add chopped avocado.', 7),
  chilisoup: dish('chilisoup', 'Red chilli soup', 35, ['chilisoup:cooked'], ['chili'], ['board', 'stove'], 'Chop 2 chillies and boil them.', 7),
  tamale: dish('tamale', 'Steamed tamale', 20, ['tamale:cooked'], ['tamale'], ['steamer'], 'Steam a tamale.', 7),
  limetamale: dish('limetamale', 'Zesty tamale', 35, ['tamale:cooked', 'lime:chopped'], ['tamale', 'lime'], ['board', 'steamer'], 'Steam a tamale and add chopped lime.', 7),
  blackbeans: dish('blackbeans', 'Black beans', 20, ['blackbean:cooked'], ['blackbean'], ['stove'], 'Boil black beans.', 7),
  burritobowl: dish('burritobowl', 'Burrito bowl', 65, ['beef:grilled', 'blackbean:cooked', 'avocado:chopped'], ['beef', 'blackbean', 'avocado'], ['board', 'grill', 'stove'], 'Grill chopped beef, boil black beans and add chopped avocado.', 7),
  zucchini: dish('zucchini', 'Tender zucchini', 25, ['zucchini:cooked'], ['zucchini'], ['board', 'steamer'], 'Chop a zucchini, then steam it.', 7),
  greenbeans: dish('greenbeans', 'Beans and zucchini', 50, ['blackbean:cooked', 'zucchini:cooked'], ['blackbean', 'zucchini'], ['board', 'stove', 'steamer'], 'Boil black beans and steam chopped zucchini.', 7),
  chilibeef: dish('chilibeef', 'Chilli beef', 45, ['beef:grilled', 'chili:chopped'], ['beef', 'chili'], ['board', 'grill'], 'Grill chopped beef and add chopped chilli.', 7),

  // Pasta piazza
  basilpasta: dish('basilpasta', 'Basil pasta', 35, ['pasta:cooked', 'basil:chopped'], ['pasta', 'basil'], ['board', 'stove'], 'Boil pasta and add chopped basil.', 8),
  meatballpasta: dish('meatballpasta', 'Meatball pasta', 45, ['pasta:cooked', 'meatball:grilled'], ['pasta', 'meatball'], ['grill', 'stove'], 'Boil pasta and grill meatballs.', 8),
  meatballs: dish('meatballs', 'Grilled meatballs', 20, ['meatball:grilled'], ['meatball'], ['grill'], 'Grill meatballs.', 8),
  eggplant: dish('eggplant', 'Grilled aubergine', 25, ['eggplant:grilled'], ['eggplant'], ['board', 'grill'], 'Chop an aubergine, then grill it.', 8),
  garlicsoup: dish('garlicsoup', 'Garlic soup', 35, ['garlicsoup:cooked'], ['garlic'], ['board', 'stove'], 'Chop 2 garlic bulbs and boil them.', 8),
  ravioli: dish('ravioli', 'Basil ravioli', 40, ['ravioli:cooked'], ['basil', 'pastasheet'], ['board', 'stove'], 'Chop basil, wrap it in a pasta sheet, then boil.', 8),
  artichoke: dish('artichoke', 'Steamed artichoke', 20, ['artichoke:cooked'], ['artichoke'], ['steamer'], 'Steam an artichoke.', 8),
  mozzasalad: dish('mozzasalad', 'Mozzarella salad', 20, ['mozzarella:chopped', 'basil:chopped'], ['mozzarella', 'basil'], ['board'], 'Chop mozzarella and basil.', 8),
  pizza: dish('pizza', 'Cheese pizza', 35, ['pizza:grilled', 'mozzarella:chopped'], ['pizza', 'mozzarella'], ['board', 'grill'], 'Grill a pizza base and add chopped mozzarella.', 8),
  basilpizza: dish('basilpizza', 'Basil pizza', 45, ['pizza:grilled', 'mozzarella:chopped', 'basil:chopped'], ['pizza', 'mozzarella', 'basil'], ['board', 'grill'], 'Grill a pizza base, and add chopped mozzarella and basil.', 8),
  melanzane: dish('melanzane', 'Aubergine melt', 40, ['eggplant:grilled', 'mozzarella:chopped'], ['eggplant', 'mozzarella'], ['board', 'grill'], 'Grill chopped aubergine and add chopped mozzarella.', 8),
  piazza: dish('piazza', 'Piazza feast', 60, ['eggplant:grilled', 'pasta:cooked', 'basil:chopped'], ['eggplant', 'pasta', 'basil'], ['board', 'grill', 'stove'], 'Grill chopped aubergine, boil pasta and add chopped basil.', 8),

  // Winter table
  turkey: dish('turkey', 'Roast turkey', 25, ['turkey:grilled'], ['turkey'], ['board', 'grill'], 'Chop turkey, then grill it.', 9),
  chestnuts: dish('chestnuts', 'Roast chestnuts', 20, ['chestnut:grilled'], ['chestnut'], ['grill'], 'Grill chestnuts.', 9),
  cranberrypunch: dish('cranberrypunch', 'Cranberry punch', 35, ['cranberrysoup:cooked'], ['cranberry'], ['board', 'stove'], 'Chop 2 helpings of cranberries and boil them.', 9),
  sprouts: dish('sprouts', 'Steamed sprouts', 25, ['sprout:cooked'], ['sprout'], ['board', 'steamer'], 'Chop sprouts, then steam them.', 9),
  gingerbread: dish('gingerbread', 'Gingerbread', 20, ['gingerdough:grilled'], ['gingerdough'], ['grill'], 'Grill gingerbread dough.', 9),
  plumpudding: dish('plumpudding', 'Plum pudding', 20, ['plumpudding:cooked'], ['plumpudding'], ['steamer'], 'Steam a plum pudding.', 9),
  redcabbage: dish('redcabbage', 'Red cabbage', 25, ['redcabbage:cooked'], ['redcabbage'], ['board', 'stove'], 'Chop a red cabbage, then boil it.', 9),
  turkeyberry: dish('turkeyberry', 'Turkey and cranberry', 45, ['turkey:grilled', 'cranberry:chopped'], ['turkey', 'cranberry'], ['board', 'grill'], 'Grill chopped turkey and add chopped cranberries.', 9),
  nutsprouts: dish('nutsprouts', 'Chestnut sprouts', 50, ['chestnut:grilled', 'sprout:cooked'], ['chestnut', 'sprout'], ['board', 'grill', 'steamer'], 'Grill chestnuts and steam chopped sprouts.', 9),
  candypudding: dish('candypudding', 'Candy pudding', 35, ['plumpudding:cooked', 'candycane:chopped'], ['plumpudding', 'candycane'], ['board', 'steamer'], 'Steam a plum pudding and add chopped candy cane.', 9),
  candyginger: dish('candyginger', 'Candy gingerbread', 35, ['gingerdough:grilled', 'candycane:chopped'], ['gingerdough', 'candycane'], ['board', 'grill'], 'Grill gingerbread and add chopped candy cane.', 9),
  winterfeast: dish('winterfeast', 'Winter feast', 65, ['turkey:grilled', 'redcabbage:cooked', 'cranberry:chopped'], ['turkey', 'redcabbage', 'cranberry'], ['board', 'grill', 'stove'], 'Grill chopped turkey, boil chopped red cabbage and add chopped cranberries.', 9),
};

/** What can be done with each kind of food. */
export interface FoodInfo {
  chop?: true;
  /** The station that cooks it, and what state it goes on in. */
  heat?: { on: 'grill' | 'stove' | 'steamer'; from: 'raw' | 'chopped' };
  /** What two chopped ones become in a pot. */
  soup?: FoodName;
}
const on = (station: 'grill' | 'stove' | 'steamer', from: 'raw' | 'chopped' = 'raw') => ({ heat: { on: station, from } });
/** Crates are laid out in this order. */
export const FOODS: Record<FoodName, FoodInfo> = {
  greens: { chop: true }, tomato: { chop: true, soup: 'tomatosoup' }, mushroom: { chop: true, soup: 'mushsoup', ...on('grill', 'chopped') },
  pumpkin: { chop: true, soup: 'soup' }, corn: on('grill'), egg: on('steamer'), noodles: on('stove'), wrapper: {}, dumpling: on('steamer'),
  fish: { chop: true, ...on('grill', 'chopped') }, shrimp: on('grill'), squid: { chop: true, ...on('grill', 'chopped') },
  seaweed: { chop: true, soup: 'seaweedsoup' }, rice: on('stove'), lemon: { chop: true }, clam: on('steamer'),
  bread: on('grill'), cheese: { chop: true }, sausage: on('grill'), onion: { chop: true, soup: 'onionsoup' }, potato: { chop: true, soup: 'potatosoup' },
  carrot: { chop: true, ...on('steamer', 'chopped') }, beans: on('stove'), dough: {}, bun: on('steamer'),
  chicken: { chop: true, ...on('grill', 'chopped') }, pineapple: { chop: true }, mango: { chop: true }, pepper: { chop: true, soup: 'peppersoup' },
  sweetpotato: on('steamer'), banana: on('grill'), tofu: { chop: true, ...on('steamer', 'chopped') }, ricecake: on('stove'),
  apple: { chop: true, ...on('grill', 'chopped') }, strawberry: { chop: true, soup: 'berrysoup' }, orange: { chop: true }, kiwi: { chop: true },
  watermelon: { chop: true }, pear: on('steamer'), peach: on('grill'), blueberry: on('stove'),
  batter: on('grill'), chocolate: { chop: true, soup: 'cocoasoup' }, icecream: { chop: true }, cherry: { chop: true },
  custard: on('steamer'), marshmallow: on('grill'), cookiedough: {}, cookie: on('grill'),
  mochi: on('steamer'), taro: { chop: true, soup: 'tarosoup', ...on('steamer', 'chopped') }, lotus: { chop: true, ...on('grill', 'chopped') }, pearls: on('stove'),
  riceball: on('grill'), lychee: { chop: true }, tea: on('stove'), pastry: {},
  mooncake: on('grill'), tortilla: on('grill'), avocado: { chop: true }, chili: { chop: true, soup: 'chilisoup' },
  beef: { chop: true, ...on('grill', 'chopped') }, blackbean: on('stove'), lime: { chop: true }, tamale: on('steamer'),
  zucchini: { chop: true, ...on('steamer', 'chopped') }, pasta: on('stove'), basil: { chop: true }, meatball: on('grill'),
  eggplant: { chop: true, ...on('grill', 'chopped') }, garlic: { chop: true, soup: 'garlicsoup' }, artichoke: on('steamer'), mozzarella: { chop: true },
  pizza: on('grill'), pastasheet: {}, ravioli: on('stove'), turkey: { chop: true, ...on('grill', 'chopped') },
  chestnut: on('grill'), cranberry: { chop: true, soup: 'cranberrysoup' }, sprout: { chop: true, ...on('steamer', 'chopped') }, gingerdough: on('grill'),
  plumpudding: on('steamer'), redcabbage: { chop: true, ...on('stove', 'chopped') }, candycane: { chop: true },
  soup: {}, tomatosoup: {}, mushsoup: {}, seaweedsoup: {}, onionsoup: {}, potatosoup: {}, peppersoup: {},
  berrysoup: {}, cocoasoup: {}, tarosoup: {}, chilisoup: {}, garlicsoup: {}, cranberrysoup: {},
};
/** Food names that are more than one word, or not quite what the crate is called. */
const LABELS: Partial<Record<FoodName, string>> = {
  cookiedough: 'cookie dough',
  icecream: 'ice cream',
  riceball: 'rice ball',
  tea: 'tea leaves',
  blackbean: 'black beans',
  eggplant: 'aubergine',
  pizza: 'pizza base',
  pastasheet: 'pasta sheet',
  gingerdough: 'gingerbread dough',
  plumpudding: 'plum pudding',
  redcabbage: 'red cabbage',
  candycane: 'candy cane',
  sweetpotato: 'sweet potato',
  ricecake: 'rice cakes',
  chili: 'chilli',
  blueberry: 'blueberries',
  strawberry: 'strawberries',
  cherry: 'cherries',
  cranberry: 'cranberries',
  chestnut: 'chestnuts',
  sprout: 'sprouts',
  batter: 'pancake batter',
  marshmallow: 'marshmallows',
  meatball: 'meatballs',
};
export const foodLabel = (f: FoodName) => LABELS[f] ?? f;
/** A raw shell closed around something chopped. */
export const WRAPS: { shell: FoodName; filling: FoodName; makes: FoodName }[] = [
  { shell: 'wrapper', filling: 'mushroom', makes: 'dumpling' }, { shell: 'dough', filling: 'carrot', makes: 'bun' },
  { shell: 'cookiedough', filling: 'chocolate', makes: 'cookie' },
  { shell: 'pastry', filling: 'taro', makes: 'mooncake' },
  { shell: 'pastasheet', filling: 'basil', makes: 'ravioli' },
];
/** What makes each soup. */
export const soupFrom = (soup: FoodName) => (Object.keys(FOODS) as FoodName[]).find(f => FOODS[f].soup === soup)!;

const key = (f: Food) => `${f.food}:${f.prep}`;

export function recipeOf(bowl: Bowl): RecipeId | null {
  const have = bowl.contents.map(key).sort().join();
  for (const r of Object.values(RECIPES)) if ([...r.needs].sort().join() === have) return r.id;
  return null;
}

/** A bowl only takes food that still leads to some dish. */
export function canAdd(bowl: Bowl, food: Food, menu = Object.keys(RECIPES) as RecipeId[]): boolean {
  const want = [...bowl.contents, food].map(key);
  return menu.some(id => {
    const left = [...RECIPES[id].needs];
    return want.every(k => {
      const i = left.indexOf(k);
      if (i < 0) return false;
      left.splice(i, 1);
      return true;
    });
  });
}

export function starsFor(score: number, players: number, level: LevelId): number {
  return starPoints(level, players).filter(p => score >= p).length;
}
