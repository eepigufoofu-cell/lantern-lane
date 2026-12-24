import { FOODS, RECIPES, soupFrom, WRAPS } from '../engine/rules';
import type { FoodName, Item, RecipeId } from '../engine/types';
import { CHRISTMAS_BODY, CHRISTMAS_NAMES } from './christmas-cooks';
import { CRAYON_BODY, CRAYON_NAMES } from './crayon-cooks';
import { MORE_FOOD } from './more-food';
import { WORLD_FOOD } from './world-food';

/** All art is original paper-cut SVG, used both in the kitchen and on the order tickets. */
const INK = '#2c1b33';
const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

const eyes = (x: number, y: number, gap = 9) =>
  `<ellipse cx="${x - gap}" cy="${y}" rx="3.2" ry="4.4" fill="${INK}"/><ellipse cx="${x + gap}" cy="${y}" rx="3.2" ry="4.4" fill="${INK}"/>
   <circle cx="${x - gap + 1}" cy="${y - 1.6}" r="1.1" fill="#fff"/><circle cx="${x + gap + 1}" cy="${y - 1.6}" r="1.1" fill="#fff"/>
   <ellipse cx="${x - gap - 5}" cy="${y + 6}" rx="3.6" ry="2.2" fill="#e8627c" opacity=".55"/><ellipse cx="${x + gap + 5}" cy="${y + 6}" rx="3.6" ry="2.2" fill="#e8627c" opacity=".55"/>
   <path d="M${x - 4} ${y + 5}q4 4 8 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
const feet = (c: string) => `<ellipse cx="31" cy="87" rx="8" ry="5" fill="${c}"/><ellipse cx="49" cy="87" rx="8" ry="5" fill="${c}"/>`;

const COOK_BODY: ((back: boolean) => string)[] = [
  // Teapot
  back => `${feet('#8f2f3f')}<path d="M64 48q14-2 13-14l-5-1q-1 7-10 6z" fill="#c8434f"/><path d="M17 46q-15 0-12 13t17 9" fill="none" stroke="#c8434f" stroke-width="6"/>
    <path d="M40 28c21 0 28 14 28 30S56 86 40 86 12 74 12 58s7-30 28-30z" fill="#e2595f"/><path d="M14 66q26 12 52 0-3 20-26 20T14 66z" fill="#c8434f"/>
    <path d="M23 31q17-13 34 0-17 8-34 0z" fill="#f6e7c6"/><circle cx="40" cy="20" r="5.5" fill="#f2b33d"/>${back ? '' : eyes(40, 52)}`,
  // Pepper mill
  back => `${feet('#4a2b52')}<path d="M26 46h28l8 34q-22 10-44 0z" fill="#8a5aa8"/><path d="M19 74l-1 6q22 10 44 0l-1-6q-21 9-42 0z" fill="#6c4088"/>
    <path d="M24 44q16 7 32 0l-2 7q-14 5-28 0z" fill="#f2b33d"/><ellipse cx="40" cy="32" rx="19" ry="17" fill="#a577c2"/><circle cx="40" cy="12" r="6" fill="#f6e7c6"/>${back ? '' : eyes(40, 33, 8)}`,
  // Oven mitt
  back => `${feet('#1f5c56')}<path d="M62 56q15-3 14-16-1-8-8-6-3 11-10 10z" fill="#2f9184"/><path d="M18 72V38q0-22 22-22t23 22v34z" fill="#3fae9c"/>
    <path d="M30 20q-5 6-5 14M50 20q5 6 5 14" stroke="#2f9184" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="14" y="68" width="53" height="17" rx="6" fill="#f6e7c6"/><path d="M22 70v13M32 70v13M42 70v13M52 70v13" stroke="#e2595f" stroke-width="3"/>${back ? '' : eyes(40, 48)}`,
  // Bamboo steamer
  back => `${feet('#7d5328')}<rect x="12" y="58" width="56" height="27" rx="8" fill="#c98f45"/><rect x="12" y="36" width="56" height="27" rx="8" fill="#e0ad5e"/>
    <path d="M12 62h56" stroke="#8f622c" stroke-width="3"/><path d="M12 38q4-16 28-16t28 16q-28 9-56 0z" fill="#f0cd85"/><path d="M20 32q20-7 40 0" stroke="#c98f45" stroke-width="2.5" fill="none"/><path d="M33 22q0-8 7-8t7 8" stroke="#8f622c" stroke-width="4" fill="none"/>${back ? '' : eyes(40, 49)}`,
  ...CRAYON_BODY,
  ...CHRISTMAS_BODY,
];
export const COOK_NAMES = ['Teapot', 'Pepper mill', 'Oven mitt', 'Steamer', ...CRAYON_NAMES, ...CHRISTMAS_NAMES];
export const cookSvg = (i: number, back = false) => svg(80, 92, COOK_BODY[i](back));

const leaf = (x: number, y: number, r: number, c: string) =>
  `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0q-10-9 0-24 10 15 0 24z" fill="${c}"/><path d="M0-2v-15" stroke="#e6f3b8" stroke-width="1.6"/></g>`;
/** A pot of soup, from its first ingredient to ready. */
const soupIn = (name: string, color: string, light: string, from: string): Record<string, string> => ({
  [`${name}:half`]: `<ellipse cx="24" cy="24" rx="16" ry="13" fill="#6d5a70"/><path d="M14 21h9q-1 9-5 9t-4-9zM26 21h9q-1 9-5 9t-4-9z" fill="${light}" stroke="${color}" stroke-width="2"/>`,
  [`${name}:raw`]: `<ellipse cx="24" cy="24" rx="16" ry="13" fill="${color}"/><circle cx="18" cy="21" r="3.500" fill="${light}"/><circle cx="29" cy="27" r="4.500" fill="${light}"/><circle cx="28" cy="18" r="2.500" fill="${light}"/>`,
  [`${name}:cooked`]: `<ellipse cx="24" cy="24" rx="16" ry="13" fill="${color}"/><path d="M15 25q5-7 9-1t9-1" stroke="#fff4d9" stroke-width="3" fill="none" stroke-linecap="round"/>${from === 'tomato' ? '<circle cx="30" cy="29" r="2" fill="#3f8f4f"/><circle cx="19" cy="18" r="2" fill="#3f8f4f"/>' : '<path d="M26 28q0-5 5-5t5 5z" fill="#f3ddb3"/>'}`,
});
const FOOD: Record<string, string> = {
  'greens:raw': leaf(24, 40, -48, '#3f8f4f') + leaf(24, 40, 48, '#3f8f4f') + leaf(24, 41, -22, '#58ad55') + leaf(24, 41, 22, '#58ad55') + `<rect x="17" y="35" width="14" height="6" rx="3" fill="#e2595f"/>`,
  'greens:chopped': [[14, 30, -30], [24, 26, 10], [34, 31, 40], [20, 38, 70], [31, 39, -60]].map(([x, y, r], i) => `<rect x="${x - 7}" y="${y - 3.5}" width="14" height="7" rx="3" fill="${i % 2 ? '#58ad55' : '#3f8f4f'}" transform="rotate(${r} ${x} ${y})"/>`).join(''),
  'tomato:raw': `<circle cx="24" cy="27" r="15" fill="#e0433c"/><path d="M13 35a15 15 0 0 0 24 0q-12 6-24 0z" fill="#b92f34"/><path d="M24 17l-9-4 7-1 2-5 2 5 7 1z" fill="#3f8f4f"/><ellipse cx="18" cy="23" rx="3" ry="4" fill="#f58d7d"/>`,
  'tomato:chopped': [[15, 28], [31, 25], [24, 37]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#d23a37"/><circle cx="${x}" cy="${y}" r="6.6" fill="#f0786a"/><path d="M${x} ${y - 5}v10M${x - 5} ${y}h10" stroke="#d23a37" stroke-width="2"/>`).join(''),
  'mushroom:raw': `<path d="M18 25h12l2 14q-8 5-16 0z" fill="#f6e7c6"/><path d="M6 27Q8 9 24 9t18 18q-18 7-36 0z" fill="#b4713f"/><circle cx="17" cy="19" r="3" fill="#e9c491"/><circle cx="28" cy="16" r="3.6" fill="#e9c491"/><circle cx="34" cy="23" r="2.2" fill="#e9c491"/>`,
  'mushroom:chopped': [[14, 30], [25, 24], [34, 33]].map(([x, y]) => `<path d="M${x - 9} ${y}q1-10 9-10t9 10q-3 2-6 1l1 7h-8l1-7q-3 1-6-1z" fill="#f3ddb3" stroke="#b4713f" stroke-width="2.4"/>`).join(''),
  'mushroom:grilled': [[16, 0], [31, 4]].map(([x, d]) => `<path d="M${x} ${5 + d}v36" stroke="#e9c491" stroke-width="2.6"/>` + [12, 21, 30].map(y => `<rect x="${x - 7}" y="${y + d - 3}" width="14" height="8" rx="4" fill="#a45c2c"/><path d="M${x - 4} ${y + d + 2}l8-2" stroke="#5e2f18" stroke-width="2"/>`).join('')).join(''),
  'pumpkin:raw': `<ellipse cx="13" cy="28" rx="9" ry="13" fill="#d9731f"/><ellipse cx="35" cy="28" rx="9" ry="13" fill="#d9731f"/><ellipse cx="24" cy="28" rx="11" ry="15" fill="#f08c2e"/><ellipse cx="20" cy="22" rx="2.500" ry="5" fill="#ffc27a"/><path d="M22 14q0-7 6-8l2 4q-4 1-4 5z" fill="#3f8f4f"/>`,
  'pumpkin:chopped': [[14, 30, -14], [31, 26, 20], [24, 38, 4]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><path d="M${x - 9} ${y - 5}h18q-1 13-9 13t-9-13z" fill="#f7a94a"/><path d="M${x - 9} ${y - 5}q1 13 9 13t9-13" fill="none" stroke="#d9731f" stroke-width="3"/></g>`).join(''),
  'wrapper:raw': `<circle cx="27" cy="29" r="14" fill="#dcc79c"/><circle cx="23" cy="25" r="14" fill="#fff8e6"/><circle cx="23" cy="25" r="9" fill="none" stroke="#ecdcb6" stroke-width="2"/>`,
  'dumpling:raw': [[15, 27], [32, 32]].map(([x, y]) => `<path d="M${x - 11} ${y + 5}q0-13 11-16 11 3 11 16-11 6-22 0z" fill="#fff8e6" stroke="#cdb98f" stroke-width="2"/><path d="M${x - 5} ${y - 3}q3 3 5-5 2 8 5 5" fill="none" stroke="#cdb98f" stroke-width="2"/>`).join(''),
  'dumpling:cooked': [[15, 30], [32, 35]].map(([x, y]) => `<path d="M${x - 11} ${y + 5}q0-13 11-16 11 3 11 16-11 6-22 0z" fill="#ffe9b0" stroke="#b98a3c" stroke-width="2"/><path d="M${x - 5} ${y - 3}q3 3 5-5 2 8 5 5" fill="none" stroke="#b98a3c" stroke-width="2"/>`).join('') + `<path d="M16 14q-4-4 0-9M31 17q-4-4 0-9" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round"/>`,
  'corn:raw': `<path d="M17 42Q8 26 20 20l4 22zM31 42q9-16-3-22l-4 22z" fill="#58ad55"/><path d="M15 26Q15 5 24 5t9 21q0 14-9 14t-9-14z" fill="#f7cf46"/><path d="M18 14h12M16 20h16M16 26h16M17 32h14M21 7v31M27 7v31" stroke="#dca428" stroke-width="1.800"/><path d="M16 42q-6-8 0-16 8 6 8 16zM32 42q6-8 0-16-8 6-8 16z" fill="#3f8f4f"/>`,
  'corn:grilled': `<rect x="5" y="16" width="38" height="17" rx="8.500" fill="#eeb63a"/><path d="M12 17v15M19 16v17M26 16v17M33 17v15M6 24h36" stroke="#c98a1e" stroke-width="1.800"/><path d="M11 30l6-12M21 31l6-13M31 31l6-12" stroke="#7a4218" stroke-width="3.500" stroke-linecap="round"/>`,
  'egg:raw': `<path d="M24 6c9 0 15 15 15 22a15 14 0 0 1-30 0C9 21 15 6 24 6z" fill="#f3d9bd"/><path d="M12 34q12 10 24 0-3 8-12 8t-12-8z" fill="#ddb993"/><ellipse cx="19" cy="19" rx="3" ry="5" fill="#fff" opacity=".7"/>`,
  'egg:cooked': `<path d="M6 27q-1-13 13-13 13-6 20 5 8 9-1 16-15 10-28 2-5-4-4-10z" fill="#fff"/><path d="M7 32q14 12 31 2-15 13-31-2z" fill="#dcd3c4"/><circle cx="24" cy="25" r="8" fill="#f7b52c"/><ellipse cx="21" cy="22" rx="2.500" ry="1.800" fill="#ffe08a"/>`,
  'noodles:raw': `<path d="M12 6q4 18 0 36M18 6q2 18 0 36M24 6v36M30 6q-2 18 0 36M36 6q-4 18 0 36" stroke="#f0d79a" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="10" y="19" width="28" height="9" rx="3" fill="#e2595f"/>`,
  'noodles:cooked': `<ellipse cx="24" cy="28" rx="17" ry="11" fill="#f0d79a"/><path d="M9 27q5-9 11-2t11-2 8 4M10 33q7-6 13 0t14-2M14 21q8-5 18 1" stroke="#cfa955" stroke-width="2.200" fill="none" stroke-linecap="round"/>`,
  ...soupIn('tomatosoup', '#d8432f', '#f0786a', 'tomato'), ...soupIn('mushsoup', '#a87750', '#d9b183', 'mushroom'),
  ...soupIn('seaweedsoup', '#4f9276', '#8fcbb0', 'seaweed'), ...soupIn('onionsoup', '#b8763a', '#f3d9b0', 'onion'),
  ...soupIn('potatosoup', '#e3c069', '#f9ebbb', 'potato'), ...soupIn('peppersoup', '#c42a2a', '#f07a5a', 'tomato'),
  ...soupIn('berrysoup', '#c4304f', '#f58aa0', 'strawberry'), ...soupIn('cocoasoup', '#6b3a22', '#a86b45', 'chocolate'), ...soupIn('tarosoup', '#a884bd', '#e0cbe8', 'taro'), ...soupIn('chilisoup', '#c9301f', '#ff9a6a', 'tomato'), ...soupIn('garlicsoup', '#e6d3a0', '#fff8e6', 'garlic'), ...soupIn('cranberrysoup', '#b01838', '#f3677a', 'cranberry'),
  ...MORE_FOOD, ...WORLD_FOOD,
  'soup:half': `<ellipse cx="24" cy="24" rx="16" ry="13" fill="#6d5a70"/><path d="M15 21h16q-1 11-8 11t-8-11z" fill="#f7a94a" stroke="#d9731f" stroke-width="2"/>`,
  'soup:raw': `<ellipse cx="24" cy="24" rx="16" ry="13" fill="#e08a3a"/><circle cx="18" cy="21" r="3.500" fill="#f7b565"/><circle cx="29" cy="27" r="4.500" fill="#f7b565"/><circle cx="28" cy="18" r="2.500" fill="#f7b565"/>`,
  'soup:cooked': `<ellipse cx="24" cy="24" rx="16" ry="13" fill="#f28a22"/><path d="M15 25q5-7 9-1t9-1" stroke="#fff4d9" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="30" cy="29" r="2" fill="#3f8f4f"/><circle cx="19" cy="18" r="2" fill="#3f8f4f"/>`,
  // A round lantern-shaped extinguisher with a brass top and a short hose.
  'extinguisher': `<path d="M27 11q13-2 13 11v7" stroke="#2c1b33" stroke-width="4" fill="none"/><path d="M36 28h8l2 8H34z" fill="#2c1b33"/><rect x="8" y="16" width="25" height="29" rx="11" fill="#d92f3a"/><path d="M12 38q8 5 17 0-1 7-8 7-8 0-9-7z" fill="#a81f33"/><rect x="8" y="25" width="25" height="9" fill="#fff4d9"/><path d="M20.500 25.500q5 4 0 8-5-4 0-8z" fill="#e0433c"/><rect x="14" y="11" width="13" height="6" rx="2" fill="#f2b33d"/><path d="M11 6l17 3M14 11h13" stroke="#2c1b33" stroke-width="4" stroke-linecap="round"/>`,
  'burnt': `<path d="M10 36q-2-9 7-11 1-10 10-6 10-2 9 8 6 5 0 10-13 6-26-1z" fill="#2b2229"/><path d="M18 14q-4-4 0-8M29 13q-4-4 0-8" stroke="#8b7f8c" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
};
const bowl = (inside: string) => `<ellipse cx="24" cy="24" rx="19" ry="8" fill="#2f6f8f"/>${inside}<path d="M5 24q19 10 38 0-1 18-13 19H18Q6 42 5 24z" fill="#4f9fbe"/><path d="M8 31q16 8 32 0" stroke="#f6e7c6" stroke-width="2.4" fill="none"/>`;
const inBowl = (k: string, dx: number, size: number) => `<g transform="translate(${24 + dx - 24 * size} ${31.5 - 48 * size}) scale(${size})">${FOOD[k]}</g>`;

export function itemKey(item: Item): string {
  if (item.kind === 'extinguisher') return 'extinguisher';
  if (item.kind === 'food' && item.prep === 'burnt') return 'burnt';
  if (item.kind === 'food') return `${item.food}:${item.prep}`;
  return ['bowl', ...item.contents.map(f => `${f.food}:${f.prep}`).sort()].join('+');
}
const SOUP_COLOR: Record<string, string> = { 'soup:cooked': '#f28a22', 'tomatosoup:cooked': '#d8432f', 'mushsoup:cooked': '#a87750', 'seaweedsoup:cooked': '#4f9276', 'onionsoup:cooked': '#b8763a', 'potatosoup:cooked': '#e3c069', 'peppersoup:cooked': '#c42a2a',
  'berrysoup:cooked': '#c4304f', 'cocoasoup:cooked': '#6b3a22', 'tarosoup:cooked': '#a884bd', 'chilisoup:cooked': '#c9301f', 'garlicsoup:cooked': '#e6d3a0', 'cranberrysoup:cooked': '#b01838',
};
/** Sweet soups get a sugar petal on top instead of a herb. */
const SWEET = new Set(['berrysoup:cooked', 'cocoasoup:cooked', 'tarosoup:cooked', 'cranberrysoup:cooked']);
/** A bowl showing whatever is in it, side by side. */
function filled(keys: string[]): string {
  const soup = SOUP_COLOR[keys[0]];
  if (soup) return bowl(`<ellipse cx="24" cy="24" rx="17" ry="6.500" fill="${soup}"/><path d="M14 24q5-4 10 0t10 0" stroke="#fff4d9" stroke-width="2.500" fill="none" stroke-linecap="round"/><circle cx="31" cy="21" r="1.800" fill="${SWEET.has(keys[0]) ? '#ffb3c7' : '#3f8f4f'}"/>`);
  const gap = keys.length > 2 ? 6 : 7, size = keys.length > 2 ? 0.58 : 0.72;
  return bowl(keys.map((k, i) => inBowl(k, (i - (keys.length - 1) / 2) * gap * (keys.length > 1 ? 2 : 0), size)).join(''));
}
/** Every partly and fully filled bowl on the way to some dish. */
const BOWLS: Record<string, string> = { bowl: bowl('') };
for (const { needs } of Object.values(RECIPES)) {
  for (let pick = 1; pick < 1 << needs.length; pick++) {
    const keys = needs.filter((_, i) => pick & (1 << i)).sort();
    BOWLS[['bowl', ...keys].join('+')] = filled(keys);
  }
}
export const itemSvg = (key: string) => svg(48, 48, FOOD[key] ?? BOWLS[key]);

const lantern = (x: number, y: number, c: string, d: string) =>
  `<path d="M${x} ${y - 16}v5" stroke="${INK}" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="12" ry="11" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="5" ry="11" fill="${d}"/><rect x="${x - 6}" y="${y - 13}" width="12" height="4" rx="2" fill="${INK}"/><path d="M${x} ${y + 11}v7" stroke="${c}" stroke-width="3"/>`;

/** Station pictures drawn on top of a 64 by 64 counter. */
const STATION: Record<string, string> = {
  crate: `<rect x="7" y="9" width="50" height="46" rx="5" fill="#8f5f3a"/><rect x="11" y="13" width="42" height="38" rx="3" fill="#5f3b2a"/><path d="M7 47h50v5q0 3-4 3H11q-4 0-4-3z" fill="#a87247"/>`,
  board: `<rect x="6" y="14" width="46" height="36" rx="7" fill="#c98f45"/><rect x="9" y="17" width="40" height="30" rx="5" fill="#e6b973"/><path d="M57 14v18" stroke="#dfe7ea" stroke-width="6" stroke-linecap="round"/><path d="M57 36v13" stroke="#e2595f" stroke-width="6" stroke-linecap="round"/>`,
  grill: `<rect x="5" y="7" width="54" height="50" rx="8" fill="#3b2b40"/><rect x="10" y="12" width="44" height="40" rx="5" fill="#d9552f"/><path d="M12 44q8-10 14-2t12-4 14 4v8H12z" fill="#f2b33d"/><path d="M17 11v42M27 11v42M37 11v42M47 11v42" stroke="#3b2b40" stroke-width="4"/>`,
  stove: `<rect x="5" y="7" width="54" height="50" rx="8" fill="#3b2b40"/><circle cx="32" cy="32" r="23" fill="#d9552f"/><rect x="1" y="27" width="62" height="9" rx="4" fill="#8b93a8"/><ellipse cx="32" cy="32" rx="22" ry="20" fill="#aab3c4"/><ellipse cx="32" cy="32" rx="18" ry="15.500" fill="#4b4158"/>`,
  steamer: `<rect x="5" y="7" width="54" height="50" rx="8" fill="#3b2b40"/><circle cx="32" cy="32" r="24" fill="#c98f45"/><circle cx="32" cy="32" r="19" fill="#f0cd85"/><path d="M15 26h34M13 32h38M15 38h34" stroke="#c98f45" stroke-width="2.500"/>`,
  sink: `<rect x="4" y="7" width="56" height="50" rx="8" fill="#aab3c4"/><rect x="10" y="15" width="44" height="37" rx="7" fill="#3f86a3"/><path d="M15 36q6-5 12 0t12 0 11 0" stroke="#9fd6e6" stroke-width="3" fill="none"/><path d="M32 6v15" stroke="#6d7690" stroke-width="7" stroke-linecap="round"/>`,
  crank: `<rect x="9" y="12" width="46" height="42" rx="7" fill="#a87247"/><circle cx="32" cy="33" r="16" fill="#f6e7c6"/><circle cx="32" cy="33" r="16" fill="none" stroke="#e2595f" stroke-width="5" stroke-dasharray="8 8.750"/><path d="M32 33L47 14" stroke="#2c1b33" stroke-width="6" stroke-linecap="round"/><circle cx="47" cy="14" r="6" fill="#f2b33d"/><circle cx="32" cy="33" r="4.500" fill="#2c1b33"/>`,
  basket: `<path d="M8 30Q32-8 56 30" stroke="#7d5328" stroke-width="4" fill="none"/><ellipse cx="32" cy="36" rx="27" ry="19" fill="#b07a38"/><ellipse cx="32" cy="33" rx="22" ry="14" fill="#e0ad5e"/><path d="M12 33h40M16 26h32M16 40h32" stroke="#c98f45" stroke-width="2.500"/>`,
  flame: `<path d="M12 56Q0 36 16 24q1 9 6 9Q18 14 34 3q-1 14 9 19 3 5 2 11 5-2 5-9 13 18 0 32z" fill="#e0433c"/><path d="M20 57q-8-13 5-22 1 6 4 6 0-10 9-15-1 9 5 13 5 9-3 18z" fill="#f2b33d"/><path d="M27 57q-3-8 5-13 7 5 4 13z" fill="#fff4d9"/>`,
  rack: `<rect x="6" y="10" width="52" height="44" rx="6" fill="#a87247"/><path d="M10 20h44M10 32h44M10 44h44" stroke="#8f5f3a" stroke-width="3"/>`,
  window: `<rect x="0" y="6" width="64" height="52" fill="#e2595f"/><path d="M8 6h16v52H8zM40 6h16v52H40z" fill="#f6e7c6"/><path d="M32 18v22M22 32l10 11 10-11" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  bin: `<ellipse cx="32" cy="32" rx="24" ry="22" fill="#4a7d7a"/><ellipse cx="32" cy="32" rx="18" ry="16" fill="#22393d"/><path d="M24 25l16 14M40 25L24 39" stroke="#6fa8a2" stroke-width="5" stroke-linecap="round"/>`,
};
export const stationSvg = (k: string) => svg(64, 64, STATION[k]);

export const treeSvg = svg(150, 190,
  `<path d="M66 176q6-40-4-70l12 14 6-30 8 32 14-16q-14 32-8 70z" fill="#7a4a3a"/>
   <path d="M22 80q-20-24 8-38Q32 8 66 14q26-18 46 8 34 2 28 34 8 30-24 34-20 20-42 6-30 12-52-16z" fill="#2f7a63"/>
   <path d="M34 70q-12-18 8-26 4-22 28-16 20-12 34 8 22 2 18 22-4 20-24 18-18 14-34 4-18 6-30-10z" fill="#43977a"/>
   ${lantern(40, 96, '#e2595f', '#f58d7d')}${lantern(76, 108, '#f2b33d', '#f9d57e')}${lantern(112, 92, '#e2595f', '#f58d7d')}`);

export const lanternSvg = svg(48, 60, `<path d="M24 0v8" stroke="#f6e7c6" stroke-width="3"/><ellipse cx="24" cy="30" rx="21" ry="19" fill="currentColor"/><ellipse cx="24" cy="30" rx="9" ry="19" fill="#fff" opacity=".28"/><rect x="14" y="7" width="20" height="6" rx="3" fill="${INK}"/><rect x="14" y="47" width="20" height="5" rx="2" fill="${INK}"/><path d="M24 52v8" stroke="currentColor" stroke-width="4"/>`);

export const dishKey = Object.fromEntries(Object.values(RECIPES).map(r => [r.id, ['bowl', ...[...r.needs].sort()].join('+')])) as Record<RecipeId, string>;
/** What goes into each dish, in the order a cook meets it. */
/** Dishes whose ticket shows an ingredient as it comes from the crate. */
const SPECIAL_PARTS: Partial<Record<RecipeId, string[]>> = { noodles: ['noodles:raw', 'greens:chopped'], eggnoodles: ['noodles:raw', 'egg:cooked'] };
function partsOf(id: RecipeId): string[] {
  const { needs } = RECIPES[id];
  if (needs.length > 1) return needs;
  const food = needs[0].split(':')[0] as FoodName, wrap = WRAPS.find(w => w.makes === food);
  if (wrap) return [`${wrap.filling}:chopped`, `${wrap.shell}:raw`];
  if (food.includes('soup')) return Array(2).fill(`${soupFrom(food)}:chopped`);
  return [`${food}:${FOODS[food].heat!.from}`, needs[0]];
}
export const partKeys = Object.fromEntries((Object.keys(RECIPES) as RecipeId[]).map(id => [id, SPECIAL_PARTS[id] ?? partsOf(id)])) as Record<RecipeId, string[]>;

/** Every picture the kitchen needs, by texture name. */
export function textures(): Record<string, string> {
  const out: Record<string, string> = { tree: treeSvg };
  COOK_BODY.forEach((_, i) => { out[`cook${i}`] = cookSvg(i); out[`cook${i}back`] = cookSvg(i, true); });
  for (const k of [...Object.keys(FOOD), ...Object.keys(BOWLS)]) out[k] = itemSvg(k);
  for (const k of Object.keys(STATION)) out[k] = stationSvg(k);
  return out;
}

export const dataUri = (s: string) => `data:image/svg+xml,${encodeURIComponent(s)}`;
