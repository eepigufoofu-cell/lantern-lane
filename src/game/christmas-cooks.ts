import { blush, dot, line, scribble, shape, shoes, WAX } from './crayon-cooks';

/** Four original Christmas cooks, in the same crayon style. */
const smile = (y: number) => shape(`M32 ${y}q8 3 16 0-1 7-8 7t-8-7z`, '#a8323f', 2);
const eyes = (y: number, gap = 9) => dot(40 - gap, y, 3.3) + dot(40 + gap, y, 3.3) + dot(41.2 - gap, y - 1.3, 1.1, '#fff') + dot(41.2 + gap, y - 1.3, 1.1, '#fff');

export const CHRISTMAS_NAMES = ['Flurry', 'Tinsel', 'Ginger', 'Jingle'];
export const CHRISTMAS_BODY: ((back: boolean) => string)[] = [
  // Flurry: a snowman with a chef's hat, a carrot nose and a long teal scarf.
  back => line('M22 66L9 55M9 55l-5 1M9 55l0-6M58 66l13-11M71 55l5 1M71 55l0-6', WAX, 4.5) + line('M22 66L9 55M58 66l13-11', '#8a5a3a', 2)
    + shape('M40 54q22 0 22 18 0 17-22 17t-22-17q0-18 22-18z', '#f7fbff') + scribble('M22 80l5-9M29 85l6-11', '#c5d8e8')
    + shape('M40 21q20 0 20 18 0 19-20 19T20 39q0-18 20-18z', '#f7fbff') + scribble('M24 47l5-9', '#c5d8e8')
    + shape('M25 23q-11-2-9-11 3-8 11-5 5-7 13-6 9-1 13 6 9-2 11 6 1 8-9 10l-1 6q-14 5-28 0z', '#fffaf0') + line('M26 23q14 4 28 0M33 18l-1-7M47 18l1-7', WAX, 1.8) + line('M27 27q13 4 26 0', '#e0433c', 3)
    + shape('M21 54q19 9 38 0l1 7q-20 9-40 0z', '#2fa39a', 2.2)
    + (back ? shape('M30 60l9 2-2 18-9-2z', '#2fa39a', 2.2) + line('M31 66l7 1M30 72l7 1', '#f6e7c6', 2)
      : shape('M50 60l9-3 3 17-9 2z', '#2fa39a', 2.2) + line('M52 66l8-2M53 71l8-2', '#f6e7c6', 2) + dot(38, 69, 2) + dot(38, 77, 2)
        + eyes(37) + shape('M38 41l16 4-15 3q-3-3-1-7z', '#f08a35', 1.8) + line('M29 47q5 6 11 5', WAX, 2.4) + blush(24, 56, 43)),
  // Tinsel: a small tree with a star, baubles and a garland.
  back => shape('M33 78h14v8H33z', '#8a5a3a', 2.2) + shoes('#c8434f')
    + shape('M40 14q9 13 17 18-3 3-7 3 6 10 14 14-3 4-8 4 6 11 13 17-7 9-29 9T11 70q7-6 13-17-5 0-8-4 8-4 14-14-4 0-7-3 8-5 17-18z', '#3f8f4f')
    + scribble('M20 72l5-9M27 75l4-7M52 75l5-9M24 49l4-6M53 48l3-5M36 28l3-6', '#2d6b3c')
    + line('M27 34q12 7 27-1M20 52q18 11 41-1M15 71q24 9 50-1', WAX, 4.6) + line('M27 34q12 7 27-1M20 52q18 11 41-1M15 71q24 9 50-1', '#f2b33d', 2.4)
    + [[22, 64, '#e0433c'], [57, 63, '#4f9fbe'], [33, 29, '#e88bb0'], ...(back ? [[40, 63, '#e88bb0'], [34, 45, '#4f9fbe'], [47, 45, '#e0433c']] : [])].map(([x, y, c]) => shape(`M${x} ${+y - 4}q4 0 4 4t-4 4-4-4 4-4z`, c as string, 1.8)).join('')
    + shape('M40 1l3.5 7 8 1-6 5 2 8-7.5-4-7.5 4 2-8-6-5 8-1z', '#ffd35c', 2.2)
    + (back ? '' : eyes(44, 7) + smile(56) + blush(27, 53, 50)),
  // Ginger: a gingerbread cook with icing, sugar buttons and a red hat with holly.
  back => shape('M28 74q-3 9-2 12 6 4 12 1l2-9 2 9q6 3 12-1 1-3-2-12z', '#b8743a')
    + shape('M28 55Q18 53 9 58q-3 6 2 9 8 0 15-2l1 13q13 5 26 0l1-13q7 2 15 2 5-3 2-9-9-5-19-3z', '#b8743a')
    + line('M13 59q-2 3 0 6M67 59q2 3 0 6M28 83q5 2 9 0M43 83q5 2 9 0', '#fff8e6', 2.4)
    + shape('M40 14q23 0 23 21T40 57 17 35q0-21 23-21z', '#c98345') + scribble('M22 45l4-8M54 49l5-9', '#a5652f')
    + shape('M22 21q17-9 36 0L52 3q-12-5-24 0z', '#e0433c') + shape('M19 21q20-10 42 0l-1 6q-20-9-40 0z', '#fff8e6', 2.2) + shape('M44 6q5-7 9-2 4 3-1 6 3 5-2 6-6 0-6-10z', '#3f8f4f', 1.8) + dot(45, 9, 2.6, '#ffd35c')
    + (back ? line('M40 34v14M34 37.5l12 7M46 37.5l-12 7M21 38q3 3 3 7M59 38q-3 3-3 7', '#fff8e6', 2.4)
      : line('M22 33q3-5 6-2t6-1M46 30q3 3 6 1t6 2', '#fff8e6', 2.4) + eyes(38, 10) + line('M30 46q10 9 20 0', WAX, 4.6) + line('M30 46q10 9 20 0', '#fff8e6', 2.4) + blush(24, 56, 45)
        + dot(40, 62, 3.4) + dot(40, 62, 2.2, '#e0433c') + dot(40, 71, 3.4) + dot(40, 71, 2.2, '#3fae9c')),
  // Jingle: a reindeer with lights strung on the antlers and a bell on the scarf.
  back => line('M28 20Q18 16 17 4M20 12Q12 13 8 7M52 20q10-4 11-16M60 12q8 1 12-5', WAX, 7) + line('M28 20Q18 16 17 4M20 12Q12 13 8 7M52 20q10-4 11-16M60 12q8 1 12-5', '#d9b183', 3.4)
    + [[17, 6, '#ffd35c'], [9, 9, '#4f9fbe'], [23, 17, '#e88bb0'], [63, 6, '#3fae9c'], [71, 9, '#ffd35c'], [57, 17, '#e0433c']].map(([x, y, c]) => dot(+x, +y, 3.5) + dot(+x, +y, 2.3, c as string)).join('')
    + shoes('#5a3b38') + shape('M24 58q16-5 32 0l6 23q-22 7-44 0z', '#2f6f8f')
    + line('M20 78q20 6 40 0', '#fff8e6', 3) + (back ? shape('M37 73q3-6 7 0 0 5-4 5t-3-5z', '#fff8e6', 1.8) : line('M23 73l4-3 4 3 4-3M45 70l4 3 4-3 4 3', '#fff8e6', 2))
    + shape('M18 31Q5 25 4 33q3 9 15 7zM62 31q13-6 14 2-3 9-15 7z', '#a8683f', 2.2)
    + shape('M40 18q23 0 23 21T40 59 17 39q0-21 23-21z', '#a8683f') + scribble('M23 32l5-9M52 29l3-6', '#83492a')
    + (back ? scribble('M27 48l5-11M38 52l5-12M49 49l5-11', '#83492a')
      : shape('M40 41q14 0 14 8 0 9-14 9t-14-9q0-8 14-8z', '#ecd0a4', 2) + eyes(35, 11) + shape('M34 43q6-3 12 0-1 6-6 6t-6-6z', '#46304f', 1.8) + dot(38, 44, 1, '#fff') + line('M34 52q6 4 12 0', WAX, 2.2) + blush(22, 58, 45))
    + shape('M22 57q18 8 36 0l1 5q-19 8-38 0z', '#e0433c', 2.2) + (back ? '' : shape('M36 62q4-4 8 0l1 5q-5 3-10 0z', '#ffd35c', 1.8) + dot(40, 66, 1.2)),
];
