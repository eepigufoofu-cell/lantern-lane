import { RULES } from '../engine/rules';
import type { State } from '../engine/types';

/**
 * Original tunes and a few old carols, played live by the browser rather than from recordings, so that they can speed up
 * and tense up without a gap as time runs out.
 */
interface Song {
  name: string;
  /** Beats per minute, and the pitch of the home note in hertz. */
  bpm: number; home: number;
  /** Semitones above home for each note of the scale. */
  scale: number[];
  /** The chord for each bar, as a step of the scale. */
  chords: number[];
  /**
   * Bars of 8 half-beats, or of 6 for a waltz. 0 to 9 and then a, b, c, d are steps of the scale,
   * "." is a rest, and "-" lets the last note ring.
   */
  tune: string;
  /** Which half-beats the bass plays: r for the chord's root, f for its fifth, o for the root an octave up. */
  bass: string;
  /** Half-beats on which the chord is plucked. */
  pluck: string;
  /** Makes a gentle piano song: the left hand rolls through these steps above the chord's root, over soft strings. */
  roll?: string;
  /** Adds a music box above a piano song's tune, and sleigh bells on the beat. */
  bells?: boolean;
}
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10], HARMONIC = [0, 2, 3, 5, 7, 8, 11], LYDIAN = [0, 2, 4, 6, 7, 9, 11], MIXED = [0, 2, 4, 5, 7, 9, 10];
export const SONGS: Song[] = [
  { name: 'Skewer Stroll', bpm: 112, home: 261.6, scale: MAJOR, chords: [0, 5, 3, 4, 0, 5, 1, 4], bass: 'r..fr.f.', pluck: '..x...x.',
    tune: '4.24.2.0 5.75.4.2 3.53.5.7 6.4.2.1. 4.24.7.4 9.7.5.4. 3.5.8.5. 4.6.8---' },
  { name: 'Steam Shuffle', bpm: 104, home: 293.7, scale: DORIAN, chords: [0, 3, 0, 6, 0, 3, 4, 0], bass: 'r.r.f.r.', pluck: '.x..x.x.',
    tune: '0..2.4.2 3..5.3.. 4.2.0.2. 1..3.6.. 0..2.4.7 7.5.3.5. 8.6.4.3. 2.1.0---' },
  { name: 'Lantern Bounce', bpm: 124, home: 293.7, scale: MAJOR, chords: [0, 4, 5, 3, 0, 4, 3, 0], bass: 'r.o.r.o.', pluck: '.x.x.x.x',
    tune: '0.4.7.4. 8.6.4.6. 5.7.9.7. 5.3.5.4. 4.4.2.4. 6.6.4.6. 7.5.3.1. 0.2.0---' },
  { name: 'Midnight Noodles', bpm: 100, home: 220, scale: MINOR, chords: [0, 0, 5, 6, 0, 0, 3, 4], bass: 'r..r..f.', pluck: '..x..x..',
    tune: '0.0.2.4. 4.3.2.0. 5.5.7.9. 8.6.3.1. 7.7.4.2. 4.2.3.4. 5.3.5.7. 6.4.1.0.' },
  { name: 'Paper Umbrella', bpm: 108, home: 246.9, scale: LYDIAN, chords: [0, 1, 0, 1, 5, 1, 0, 4], bass: 'r...f...', pluck: 'x.x.x.x.',
    tune: '4...2.4. 5.3.1.3. 4.7.4.2. 3.5.8.5. 9.7.5.7. 8.5.3.1. 2.4.7.4. 6.4.1---' },
  { name: 'Sizzle Street', bpm: 128, home: 220, scale: MIXED, chords: [0, 6, 3, 0, 0, 6, 3, 4], bass: 'rr.rf.r.', pluck: '..x..x.x',
    tune: '7.77.4.2 6.66.3.1 5.55.7.5 4.2.4--- 7.77.9.7 8.86.3.1 3.5.7.5. 8.6.4.1.' },
  { name: 'Paper Boats', bpm: 144, home: 196, scale: MAJOR, chords: [0, 5, 3, 4, 2, 5, 1, 4, 3, 4, 2, 5, 1, 4, 0, 0], bass: 'r.....', pluck: '......', roll: '.47974',
    tune: '4---5- 7----- 5---4- 1---2- 4---6- 9---7- 8-7-5- 6----- 7---9- 8-6-4- 6---4- 5-7-9- 8---5- 6-8-b- 9---7- 7-----' },
  { name: 'Quiet Ferry', bpm: 96, home: 220, scale: MINOR, chords: [5, 6, 0, 0, 5, 6, 2, 2, 3, 4, 0, 5, 3, 4, 0, 0], bass: 'r...f...', pluck: '........', roll: '.4798974',
    tune: '9---7-9- a---8--- 9-7-4--- ....4-7- 9---b-9- a-8-6--- 9-b-9-8- 6---.... 7---a-9- 8---6-8- 9-7-4-7- 5---7-9- a---9-7- 8-6-8-9- 7------- ........' },
  { name: 'Rooftop Cats', bpm: 118, home: 246.9, scale: HARMONIC, chords: [0, 0, 3, 0, 5, 3, 4, 0], bass: 'r...f...', pluck: '..x...x.',
    tune: '4.3.4.7. 4...2... 5.4.5.7. 4...2.0. 5.7.9.7. a.9.7.5. 6.8.6.4. 7---....' },
  { name: 'Cloud Kite', bpm: 108, home: 196, scale: MAJOR, chords: [3, 4, 2, 5, 1, 4, 0, 0, 3, 4, 2, 5, 1, 4, 0, 0], bass: 'r...r...', pluck: '........', roll: '.4797479',
    tune: '5-7-9-a- b---8--- 9-b-9-6- 7-----5- 8---9-a- 8-6-4-6- 7---4--- 2-..2-4- 5-7-9-c- b---d--- b-9-6-9- 9---7--- a-8-5-8- b-8-6-8- 7------- ........' },
  { name: 'River Waltz', bpm: 156, home: 220, scale: MINOR, chords: [0, 5, 2, 6, 3, 0, 4, 4, 5, 6, 2, 0, 3, 4, 0, 0], bass: 'r.....', pluck: '......', roll: '.47.74',
    tune: '4-7-9- 9---7- 6-9-b- a---8- 7-a-9- 9-7-4- 8---6- 4----- 5-7-9- a-8-6- 9---6- 7---4- 5-7-a- 8-9-8- 7----- ......' },
  // Six old carols that belong to everyone, in our own arrangement.
  { name: 'Jingle Bells', bpm: 132, home: 293.7, scale: MAJOR, chords: [0, 0, 0, 0, 3, 0, 1, 4, 0, 0, 0, 0, 3, 0, 4, 0], bass: 'r...f...', pluck: '........', roll: '.4798974', bells: true,
    tune: '2-2-2--- 2-2-2--- 2-4-0-1- 2------- 3-3-3-3- 3-2-2-22 2-1-1-2- 1---4--- 2-2-2--- 2-2-2--- 2-4-0-1- 2------- 3-3-3-3- 3-2-2-22 4-4-3-1- 0-------' },
  { name: 'Silent Night', bpm: 108, home: 233, scale: MAJOR, chords: [0, 0, 0, 0, 4, 4, 0, 0, 3, 3, 0, 0, 3, 3, 0, 0, 4, 4, 0, 0, 0, 4, 0, 0], bass: 'r.....', pluck: '......', roll: '.47.74', bells: true,
    tune: '4--54- 2----- 4--54- 2----- 8---8- 6----- 7---7- 4----- 5---5- 7--65- 4--54- 2----- 5---5- 7--65- 4--54- 2----- 8---8- a--86- 7----- 9----- 7-4-2- 4--31- 0----- 0-----' },
  { name: 'We Wish You a Merry Christmas', bpm: 156, home: 196, scale: MAJOR, chords: [0, 3, 1, 4, 2, 5, 1, 0, 0, 4, 1, 4, 0, 4, 1, 0], bass: 'r.....', pluck: '......', roll: '.47974', bells: true,
    tune: '7-7876 5-5-5- 8-8987 6-4-4- 9-9a98 7-5-44 5-8-6- 7---4- 7-7-7- 6---6- 7-6-5- 4---8- 9-8-7- b-4-44 5-8-6- 7---4-' },
  { name: 'Joy to the World', bpm: 104, home: 220, scale: MAJOR, chords: [0, 0, 0, 0, 3, 4, 0, 0, 0, 0, 0, 0, 0, 4, 4, 0, 0, 0, 0, 0], bass: 'r...f...', pluck: '........', roll: '.4797479', bells: true,
    tune: '7---6--5 4-----3- 2---1--- 0-----4- 5-----5- 6-----6- 7-----7- 7-6-5-4- 4--32-7- 7-6-5-4- 4--32-2- 2-2-2-23 4-----32 1-1-1-12 3-----21 0-7---5- 4--32-3- 2---1--- 0------- ........' },
  { name: 'Good King Wenceslas', bpm: 120, home: 196, scale: MAJOR, chords: [0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 3, 0, 4, 0, 4, 3, 0], bass: 'r...f...', pluck: '........', roll: '.4798974', bells: true,
    tune: '7-7-7-8- 7-7-4--- 5-4-5-6- 7---7--- 7-7-7-8- 7-7-4--- 5-4-5-6- 7---7--- b-a-9-8- 9-8-7--- 5-4-5-6- 7---7--- 4-4-5-6- 7-7-8--- b-a-9-8- 7---a--- 7-------' },
  { name: 'The First Noel', bpm: 126, home: 196, scale: MAJOR, chords: [0, 0, 3, 0, 3, 4, 0, 0, 0, 0, 3, 0, 3, 4, 0, 0, 0, 0, 3, 0, 5, 4, 0, 0], bass: 'r.....', pluck: '......', roll: '.47.74', bells: true,
    tune: '0--123 4---56 7-6-5- 4---56 7-6-5- 4-5-6- 7-4-3- 2---21 0--123 4---56 7-6-5- 4---56 7-6-5- 4-5-6- 7-4-3- 2---21 0--123 4---76 5---5- 4----- 7-6-5- 4-5-6- 7-4-3- 2---21' },
  // Soft and warm.
  { name: 'Warm Blanket', bpm: 84, home: 196, scale: MAJOR, chords: [0, 5, 3, 4, 0, 5, 1, 4, 3, 4, 2, 5, 1, 4, 0, 0], bass: 'r...f...', pluck: '........', roll: '.4798974',
    tune: '4---2-4- 7---5--- 5-7-5-3- 4-----.. 7---9-7- 5---4-2- 3-5-8-5- 6---4--- 7---5-3- 8---6-4- 9-8-7-6- 5-----4- 3-5-8-7- 6---4-1- 2-4-7--- 0-------' },
  { name: 'Candle Window', bpm: 120, home: 220, scale: MAJOR, chords: [0, 2, 3, 0, 3, 2, 1, 4, 5, 2, 3, 0, 1, 4, 0, 0], bass: 'r.....', pluck: '......', roll: '.47.74',
    tune: '7---6- 4----- 5-6-7- 4----- 7---a- 9---6- 8-7-5- 4---.. 9---7- 6---4- 5-7-a- 9---7- 8---5- 6-5-4- 7----- ......' },
  { name: 'Soft Slippers', bpm: 92, home: 246.9, scale: MAJOR, chords: [0, 0, 3, 3, 1, 4, 0, 0, 5, 5, 1, 1, 3, 4, 0, 0], bass: 'r...f...', pluck: '........', roll: '.4798974',
    tune: '2-4-7-4- 2---4--- 3-5-7-5- 3---5--- 5-8-5-3- 4-6-8-6- 7---4-2- 4------- 9---7-5- 7---5--- 8---5-3- 5------- 7-5-3-5- 6-4-1-4- 2---0--- 0-------' },
  { name: 'Two Sleepy Cats', bpm: 96, home: 220, scale: DORIAN, chords: [0, 3, 0, 3, 0, 3, 4, 0, 6, 3, 6, 0, 3, 4, 0, 0], bass: 'r...f...', pluck: '........', roll: '.4797479',
    tune: '4---0-2- 3---5--- 4---2-0- 3------- 4-7-4-2- 5-7-9-7- 6---4-1- 2------- 8---6-3- 7-5-3--- 8-a-8-6- 7---4--- 5-7-a-7- 8-6-4-6- 7---4-2- 0-------' },
  { name: 'Rain on the Awning', bpm: 88, home: 233, scale: MINOR, chords: [0, 6, 5, 4, 0, 6, 5, 5, 3, 0, 5, 2, 3, 4, 0, 0], bass: 'r...f...', pluck: '........', roll: '.4798974',
    tune: '7-4-7-9- 8---6--- 7-5-7-4- 6---4--- 7-4-7-b- a---8--- 9-7-5-7- 5------- a---9-7- 9---7-4- 7-5-4-5- 6---4--- 5-7-a-9- 8---6-4- 7------- ........' },
  { name: 'Honey Toast', bpm: 104, home: 196, scale: MAJOR, chords: [0, 3, 0, 4, 0, 3, 4, 0, 5, 2, 3, 0, 1, 4, 0, 0], bass: 'r...f...', pluck: '........', roll: '.4797479',
    tune: '0-2-4-2- 5---3--- 4-2-4-7- 6-----4- 7-4-2-4- 5-7-a--- 8-6-4-6- 7------- 9-7-9-b- 9---6--- 7-5-7-a- 9---7--- 8-5-3-5- 6-8-6-4- 7---2-1- 0-------' },
  { name: 'Paper Stars', bpm: 132, home: 174.6, scale: MAJOR, chords: [0, 5, 1, 4, 2, 5, 3, 4, 3, 4, 0, 5, 1, 4, 0, 0], bass: 'r.....', pluck: '......', roll: '.47974',
    tune: '4-7-9- b---9- a-8-5- 6----- 9---8- 7-5-7- a---7- 8---4- 5-7-a- b---8- 9-7-4- 5---7- 8-a-8- 6---8- 7----- 7-----' },
  { name: 'Homeward Bicycle', bpm: 112, home: 220, scale: MAJOR, chords: [0, 4, 5, 3, 0, 4, 3, 4, 5, 3, 0, 4, 5, 3, 4, 0], bass: 'r...f...', pluck: '........', roll: '.4797479',
    tune: '4-4-5-7- 8---6-4- 7---5-4- 5------- 4-4-5-7- 8---b--- a-9-7-5- 6------- 9-9-7-5- 7---a--- 9-7-4-7- 8------- 9-b-9-7- a-9-7-5- 6---8--- 7-------' },
  // Winter evenings.
  { name: 'First Snowflake', bpm: 100, home: 261.6, scale: MAJOR, chords: [0, 4, 5, 2, 3, 0, 1, 4, 0, 4, 5, 2, 3, 4, 0, 0], bass: 'r...f...', pluck: '........', roll: '.4798974', bells: true,
    tune: 'b---9-7- 8---6--- 9---7-5- 6------- 7-5-7-a- 9---7-4- 5-7-8--- 6------- b---9-7- 8---b--- 9-7-5-7- 9---6--- a---7-5- 8-6-4-6- 7------- ........' },
  { name: 'Sleigh Through Town', bpm: 132, home: 220, scale: MAJOR, chords: [0, 0, 3, 0, 1, 4, 0, 4, 0, 0, 3, 0, 1, 4, 0, 0], bass: 'r...f...', pluck: '........', roll: '.4797479', bells: true,
    tune: '7-4-7-9- 7---4--- a-9-a-7- 9------- 8-5-8-a- 8---6--- 7-9-7-4- 6------- 7-4-7-9- b---9--- c-a-7-a- 9------- 8-a-8-5- 6-8-b-8- 7---7--- 7-------' },
  { name: 'Mittens', bpm: 126, home: 233, scale: MAJOR, chords: [0, 0, 1, 1, 4, 4, 0, 0, 3, 3, 2, 2, 1, 4, 0, 0], bass: 'r.....', pluck: '......', roll: '.47974', bells: true,
    tune: '2-4-7- 4----- 3-5-8- 5----- 4-6-8- b---8- 9-7-4- 7----- a---9- 7-5-7- 9---8- 6-4-6- 8-7-5- 6---4- 7----- 7-----' },
  { name: 'Frosty Window', bpm: 90, home: 220, scale: MINOR, chords: [0, 5, 2, 6, 0, 5, 3, 4, 5, 6, 0, 0, 3, 4, 0, 0], bass: 'r...f...', pluck: '........', roll: '.4797479', bells: true,
    tune: 'b---9-7- 9---7-5- 9-8-6-4- 8------- 7-9-b-9- c---9-7- a-9-7-5- 8---6--- 9---7-9- a---8-6- 7---4-7- 9------- a-9-7-5- 6-8-6-4- 7------- ........' },
  { name: 'Chimney Smoke', bpm: 80, home: 207.7, scale: MAJOR, chords: [3, 0, 3, 0, 1, 5, 4, 4, 3, 0, 2, 5, 1, 4, 0, 0], bass: 'r...f...', pluck: '........', roll: '.4798974', bells: true,
    tune: '7---5-7- 4---2--- a---7-5- 7------- 8-7-5-3- 7---9-7- 6---4-6- 8------- a---9-a- 9---7-4- 6-8-9-8- 7---5--- 5-7-8-5- 6---4--- 2-4-7--- 7-------' },
  { name: 'Stocking Parade', bpm: 120, home: 196, scale: MAJOR, chords: [0, 0, 4, 4, 4, 4, 0, 0, 3, 0, 1, 4, 3, 0, 4, 0], bass: 'r...f...', pluck: '........', roll: '.4797479', bells: true,
    tune: '4-2-4-7- 9---7--- 8-6-4-6- 8------- 6-4-6-8- b---8--- 9-7-4-2- 4------- a-a-9-7- 9-7-4--- 8-8-7-5- 6---4--- a-a-b-c- b-9-7--- 8-6-4-6- 7-------' },
];
const TUNES = SONGS.map(s => s.tune.replaceAll(' ', ''));
const RUSH = RULES.hurrySeconds;

type Shape = OscillatorType;
/** Plays the notes of one half-beat at time `t`. `rush` is 0 normally and climbs from just above 0 to 1 over the last 30 seconds. */
export function halfBeat(ctx: BaseAudioContext, out: AudioNode, song: number, step: number, t: number, rush: number, length: number) {
  const s = SONGS[song], tune = TUNES[song], beats = s.bass.length, at = step % tune.length, bar = Math.floor(at / beats), beat = at % beats, pass = Math.floor(step / tune.length) % 4;
  // The key lifts as the rush begins, and again for the last 10 seconds.
  const lift = rush === 0 ? 0 : rush > 2 / 3 ? 3 : 1;
  const pitch = (n: number, octave = 0) => s.home * 2 ** (octave + (s.scale[n % 7] + 12 * Math.floor(n / 7) + lift) / 12);
  const note = (freq: number, long: number, gain: number, shape: Shape, when = t, attack = 0.008, to = out) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = shape; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(gain, when + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, when + long);
    o.connect(g).connect(to);
    o.start(when); o.stop(when + long + 0.02);
  };
  const tap = (freq: number, long: number, gain: number, when = t) => {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = hiss(ctx); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
    g.gain.setValueAtTime(gain, when); g.gain.exponentialRampToValueAtTime(0.0001, when + long);
    src.connect(f).connect(g).connect(out);
    src.start(when, (step * 0.037) % 0.7, long + 0.02);
  };

  const root = s.chords[bar], low = root > 3 ? root - 7 : root;
  // Bass.
  const b = s.bass[beat];
  if (b !== '.') note(pitch(low + 7 + (b === 'f' ? 4 : b === 'o' ? 7 : 0), -3), length * 1.7, 0.2, 'triangle');
  // Plucked chord.
  if (s.pluck[beat] === 'x') for (const n of [0, 2, 4]) note(pitch(low + 7 + n, -1), length * 1.3, 0.032, 'triangle');
  // Tune. It rests on every third time round, and climbs an octave on the fourth.
  const c = tune[at];
  if (s.roll) {
    const far = hall(ctx, out), high = pass === 3 ? 1 : 0;
    // A struck string: the note itself, and brighter overtones that fade sooner.
    const key = (n: number, octave: number, long: number, gain: number) => {
      note(pitch(n, octave), long, gain, 'triangle', t, 0.006, far);
      note(pitch(n, octave) * 2, long * 0.5, gain * 0.3, 'sine', t, 0.004, far);
      note(pitch(n, octave) * 4, long * 0.15, gain * 0.12, 'sine', t, 0.003, far);
    };
    if (s.roll[beat] !== '.') key(low + 7 + Number(s.roll[beat]), -2, length * 3, 0.05);
    if (beat === 0) for (const n of [0, 2, 4, 6]) note(pitch(low + 7 + n, -1), length * beats * 1.15, 0.014, 'triangle', t, length * 1.5, far);
    if (c !== '.' && c !== '-') {
      let hold = 1;
      while (tune[at + hold] === '-') hold++;
      const n = parseInt(c, 36), long = length * hold;
      key(n, high, Math.max(long, 0.5) * 1.5, high ? 0.07 : 0.11);
      if (s.bells) {
        note(pitch(n, 2), Math.min(1.4, long + 0.4), 0.022, 'sine', t, 0.003, far);
        note(pitch(n, 2) * 2.76, 0.18, 0.006, 'sine', t, 0.002, far);
      }
      // Strings join the tune from the second time round.
      if (pass) note(pitch(n, high - 1), long * 1.2, 0.045, 'triangle', t, Math.min(0.12, long / 3), far);
    }
  } else if (pass === 2 && rush === 0) note(pitch(low + 7 + [0, 2, 4, 7, 4, 2, 4, 2][beat]), length, 0.03, 'sine');
  else if (c !== '.' && c !== '-') {
    let hold = 1;
    while (tune[at + hold] === '-') hold++;
    const n = parseInt(c, 36), long = length * (hold > 1 ? hold : 1.6);
    note(pitch(n, pass === 3 ? 1 : 0), long, pass === 3 ? 0.055 : 0.085, 'triangle');
    note(pitch(n, pass === 3 ? 2 : 1), long * 0.5, 0.014, 'sine');
    if (pass === 1) note(pitch(n + 2), long, 0.028, 'sine');
  }
  // Drums: a soft shaker, and a wooden block outside the piano songs.
  if (beat % 2) tap(6500, 0.05, s.roll ? 0.015 : 0.05);
  else if (s.bells) for (const f of [8200, 10400]) tap(f, 0.13, 0.022);
  if (!s.roll && (beat === 2 || beat === 6)) tap(1900, 0.07, 0.1);
  if (rush === 0) return;

  // The rush: a ticking clock, a racing pulse underneath, and a drum that doubles up near the end.
  if (beat % 2 === 0) note(beat % 4 ? 1500 : 2000, 0.05, 0.05 + 0.03 * rush, 'square');
  for (const half of [0, 0.5]) note(pitch(low + 7, -2) * (half ? 2 ** (1 / 12) : 1), length * 0.42, 0.04 + 0.05 * rush, 'sawtooth', t + half * length);
  if (beat % 4 === 0 || (rush > 1 / 3 && beat % 2 === 0) || rush > 2 / 3) thump(ctx, out, t, 0.24 + 0.1 * rush);
  tap(6500, 0.04, 0.05 + 0.04 * rush, t + length / 2);
}
function thump(ctx: BaseAudioContext, out: AudioNode, t: number, gain: number) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o.connect(g).connect(out); o.start(t); o.stop(t + 0.18);
}
const hisses = new WeakMap<BaseAudioContext, AudioBuffer>();
function hiss(ctx: BaseAudioContext) {
  let b = hisses.get(ctx);
  if (!b) {
    b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    hisses.set(ctx, b);
  }
  return b;
}

const halls = new WeakMap<AudioNode, AudioNode>();
/** The soft echo of a large room, for the piano songs. */
function hall(ctx: BaseAudioContext, out: AudioNode) {
  let into = halls.get(out);
  if (!into) {
    const echo = ctx.createConvolver(), wet = ctx.createGain(), size = Math.floor(ctx.sampleRate * 1.6);
    const b = ctx.createBuffer(2, size, ctx.sampleRate);
    for (const side of [0, 1]) {
      const d = b.getChannelData(side);
      let soft = 0;
      for (let i = 0; i < size; i++) { soft += 0.25 * (Math.random() * 2 - 1 - soft); d[i] = soft * (1 - i / size) ** 3; }
    }
    echo.buffer = b; wet.gain.value = 0.35;
    into = ctx.createGain();
    into.connect(out); into.connect(echo).connect(wet).connect(out);
    halls.set(out, into);
  }
  return into;
}

/** How far into the rush a round is, from 0 (not yet) to 1 (time is up). */
export const rushOf = (timeLeft: number) => timeLeft > RUSH ? 0 : Math.max(0.01, 1 - timeLeft / RUSH);
/** Seconds in a half-beat. The rush starts 15% faster and ends 50% faster. */
export const halfBeatLength = (song: number, rush: number) => 30 / SONGS[song].bpm / (rush ? 1.15 + 0.35 * rush : 1);

/** The round's menu is random, and every browser in a room has it, so all of them pick the same tune. */
export function songFor(s: State, last: number): number {
  let n = 7;
  for (const c of s.level + s.menu.join()) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  n = ((n ^ (n >>> 13)) >>> 0) % SONGS.length;
  return n === last ? (n + 1) % SONGS.length : n;
}

let song = -1, step = 0, next = 0, playing = -1, wasIdle = true;
let bus: GainNode | null = null;
/** What is playing now, for tests. */
export const nowPlaying = () => ({ song: wasIdle ? null : SONGS[song]?.name ?? null, step });

/** Call every frame. Plays while `on`, and falls silent otherwise. `round` changes with every new round. */
export function playMusic(ctx: AudioContext | null, s: State | null, on: boolean, round: number) {
  if (!ctx || ctx.state !== 'running') return;
  if (!bus) { bus = ctx.createGain(); bus.gain.value = 0; bus.connect(ctx.destination); }
  const now = ctx.currentTime;
  if (!s || !on) {
    if (!wasIdle) { wasIdle = true; bus.gain.cancelScheduledValues(now); bus.gain.setTargetAtTime(0, now, 0.04); }
    return;
  }
  if (playing !== round) { playing = round; song = songFor(s, song); step = 0; }
  if (wasIdle) {
    wasIdle = false;
    bus.gain.cancelScheduledValues(now); bus.gain.setTargetAtTime(1.2, now + 0.1, 0.06);
    next = now + 0.2;
  }
  // After a hiccup, carry on from here instead of rushing through what was missed.
  if (next < now - 0.1) next = now + 0.03;
  while (next < now + 0.18) {
    const rush = s.phase === 'playing' ? rushOf(s.timeLeft) : 0, length = halfBeatLength(song, rush);
    halfBeat(ctx, bus, song, step++, next, rush, length);
    next += length;
  }
}
