/** Four original kids, drawn as if in wax crayon: thick uneven outlines and scribbled shading. */
export const WAX = '#3a2430';
type Points = string;
/** A coloured shape with a wobbly outline: a heavy line, and a thinner one that misses it slightly. */
export const shape = (d: Points, fill: string, width = 2.6) =>
  `<path d="${d}" fill="${fill}" stroke="${WAX}" stroke-width="${width}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${WAX}" stroke-width="${width * 0.35}" stroke-linejoin="round" transform="translate(.9 -.7)" opacity=".7"/>`;
export const line = (d: Points, color = WAX, width = 2.2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Zigzag shading. */
export const scribble = (d: Points, color: string) => line(d, color, 2.4);
export const dot = (x: number, y: number, r: number, c = WAX) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
export const blush = (x1: number, x2: number, y: number) => [x1, x2].map(x => line(`M${x - 4} ${y + 1.5}l2.5-3M${x - 0.5} ${y + 1.5}l2.5-3M${x + 3} ${y + 1.5}l2.5-3`, '#e8627c', 1.5)).join('');
export const shoes = (c: string) => shape('M22 84q1-6 9-5 7 0 7 6-1 5-9 4-8 0-7-5z', c, 2.2) + shape('M42 85q0-6 8-6 8 0 8 6-1 4-8 4-8 0-8-4z', c, 2.2);

export const CRAYON_NAMES = ['Pip', 'Clank', 'Juno', 'Rawr'];
export const CRAYON_BODY: ((back: boolean) => string)[] = [
  // Pip: teal hair in two puffs, a gap in her grin, and orange overalls.
  back => shape('M4 21q-2-11 9-13 11-1 13 9 1 10-9 12-11 1-13-8z', '#2fa39a') + shape('M54 18q2-11 13-10 11 2 9 13-2 9-13 8-10-2-9-11z', '#2fa39a')
    + scribble('M9 22l6-9M14 24l7-10M59 21l6-9M64 24l7-10', '#1f7d77')
    + shoes('#7b4fa3') + shape('M24 57q16-5 32 0l5 24q-20 6-42 0z', '#f4f0df') + shape('M27 61q13 5 26 0l6 20q-19 7-38 0z', '#f08a35')
    + scribble('M26 80l5-10M33 82l7-13M42 82l7-12M50 81l4-7', '#cf6a1d') + (back ? line('M29 62L48 71M51 62L32 71', '#cf6a1d', 4) : dot(31, 64, 2, '#ffe08a') + dot(49, 64, 2, '#ffe08a'))
    + (back ? shape('M14 38q-1-24 26-25 27 1 26 25-2 21-26 21T14 38z', '#2fa39a') + scribble('M22 45l8-22M31 52l10-32M42 52l9-28M53 46l5-14', '#1f7d77') + line('M40 14v44', '#1f7d77', 2)
      : shape('M14 38q-1-24 26-25 27 1 26 25-2 21-26 21T14 38z', '#f6c79d') + shape('M13 36q0-24 27-24 27 0 27 24-6-9-14-12-6 4-13 1-8 5-14 0-8 3-13 11z', '#2fa39a') + scribble('M20 26l6-9M30 23l6-9M47 22l4-7M56 23l3-5', '#1f7d77')
        + dot(30, 39, 3.2) + dot(51, 39, 3.2) + dot(35, 45, 0.9, '#b9764a') + dot(46, 45, 0.9, '#b9764a') + dot(40.5, 43.5, 0.9, '#b9764a') + blush(22, 58, 47)
        + shape('M32 48q9 3 18-1-2 9-9 9-7 0-9-8z', '#a8323f', 2) + `<path d="M34 49.5l5 .5v3.5l-4-.5zM43 50l5-1-1.5 3.5-3.5.5z" fill="#fff"/>`),
  // Clank: a saucepan for a hat, one eye shut, and a striped jumper.
  back => shoes('#c8434f') + shape('M23 57q17-5 34 0l5 23q-21 7-44 0z', '#f6e7c6')
    + line('M22 63q18 5 36 0M20 70q20 6 40 0M19 77q21 7 42 0', '#3b6fb5', 4)
    + shape('M12 41q0-20 28-20t28 20q-2 19-28 19T12 41z', '#d99b6c')
    + (back ? shape('M12 40q0-20 28-20t28 20q-1 10-9 14-19 5-38 0-8-4-9-14z', '#6b3f2a') + scribble('M20 49l6-13M29 53l8-17M40 54l8-17M52 52l6-13', '#4d2a1b')
      : line('M13 38q3 4 3 9M17 35q2 3 2 6M67 38q-3 4-3 9M63 35q-2 3-2 6', '#6b3f2a', 4)
        + dot(30, 42, 3.3) + line('M45 43q5-6 10 0', WAX, 2.8) + line('M26 35l8 1M46 36l9-3', '#6b3f2a', 2) + blush(22, 59, 50)
        + line('M33 50q9 6 17-2', WAX, 2.6) + shape('M41 52q5 1 7-2 2 6-2 8-5 0-5-6z', '#ef7f8d', 1.8))
    + shape('M65 22q8-5 13-4l1 5q-6 0-12 5z', '#5a4a5e', 2.2) + shape('M11 31q-2-14 1-23 28-6 56 0 3 10 0 23-28-6-57 0z', '#a9b6c4') + shape('M8 30q32-9 64 0l-1 5q-31-8-62 0z', '#c9d4de', 2.2)
    + scribble('M18 25l6-13M27 23l5-10M55 23l5-10', '#8593a3') + line('M41 12q8 0 13 1', '#fff', 2.6),
  // Juno: a cloud of dark curls, big round glasses, and a purple raincoat.
  back => shape('M40 5q9-5 14 2 10-1 11 8 9 4 6 13 6 8-1 14 0 9-9 11-20 8-42 0-9-2-9-11-7-6-1-14-3-9 6-13 1-9 11-8 5-7 14-2z', '#46304f')
    + scribble('M14 30q4-5 8 0M14 42q4-5 8 0M20 18q4-5 8 0M36 12q4-5 8 0M52 17q4-5 8 0M60 30q4-5 8 0M59 43q4-5 8 0', '#6d4d79')
    + shoes('#2f9184') + shape('M24 56q16-5 32 0l7 25q-23 7-46 0z', '#b56bc4') + scribble('M23 80l6-14M31 82l6-13M46 82l6-13M54 80l4-9', '#8f49a0')
    + (back ? shape('M27 57q13 8 26 0 0 10-13 11-13-1-13-11z', '#b56bc4', 2.2) + scribble('M29 48q4-5 8 0M42 48q4-5 8 0M34 36q5-5 10 0M26 28q4-5 8 0M45 27q4-5 8 0', '#6d4d79')
      : line('M40 60v21', WAX, 1.8) + dot(44, 66, 1.8, '#ffe08a') + dot(44, 74, 1.8, '#ffe08a')
        + shape('M19 38q0-17 21-17t21 17q-1 20-21 20T19 38z', '#a8683f') + shape('M18 36q0-17 22-18 21 1 22 18-6-3-8-9-5 3-9-1-6 4-11 0-6 7-14 10z', '#46304f', 2.2)
        + `<circle cx="30" cy="40" r="8" fill="#eaf6f5"/><circle cx="50" cy="40" r="8" fill="#eaf6f5"/>` + dot(31, 40, 3.1) + dot(49, 40, 3.1) + line('M22 40q0-8 8-8t8 8-8 8-8-8zM42 40q0-8 8-8t8 8-8 8-8-8zM38 39q2-2 4 0', '#e0433c', 2.5)
        + line('M33 51q7 6 14-1l2-2', WAX, 2.5)),
  // Rawr: ginger fringe, a plaster on the nose, and a green dinosaur suit.
  back => shape('M62 74q12 2 16-8 2 15-14 18z', '#6fb548') + shape('M20 80q0-24 20-25 20 1 21 25-1 6-9 6l-3-5H33l-3 5q-10 0-10-6z', '#6fb548')
    + (back ? '' : shape('M29 79q0-17 11-18 11 1 12 18-12 4-23 0z', '#dcecae', 2)) + line('M22 88h14M45 88h14', WAX, 4)
    + shape('M11 38Q9 9 40 8q31 1 29 30-1 22-29 22T11 38z', '#6fb548') + shape('M20 14l1-11 9 7zM35 9l5-7 6 7zM51 10l9-7 1 11z', '#f2b33d', 2.2)
    + (back ? shape('M34 24l6-9 6 9zM34 39l6-9 6 9zM34 54l6-9 6 9zM35 72l5-9 6 9z', '#f2b33d', 2.2) + scribble('M17 42l6-13M22 50l6-14M54 50l6-14M60 42l4-10', '#4f8f30')
      : scribble('M15 32l5-9M18 40l2-5M61 26l4 7', '#4f8f30') + shape('M19 41q0-19 21-19t21 19q-1 17-21 17T19 41z', '#ffdcb8', 2.2)
        + shape('M22 33q4-11 18-11 13 0 18 11-6 0-8-4-3 5-8 0-3 5-9 1-4 4-11 3z', '#e8732c', 2.2) + dot(30, 41, 3.1) + dot(50, 41, 3.1)
        + shape('M34 44l11-3 1 4-11 3z', '#f7b7a0', 1.5) + dot(40, 44.5, 0.8) + blush(25, 56, 49) + shape('M32 50q8 2 16 0-1 7-8 7t-8-7z', '#a8323f', 2) + `<path d="M34 51l2.5 3 2-2.700zM42 51.5l2 2.700 2.5-3.200z" fill="#fff"/>`),
];
