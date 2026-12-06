// Rig test: a line-up of characters, moods and poses, then close-ups. Not a real video.
import { W, H, C, bg, rect, at, text, line } from '../../engine/core.js';
import { person, idle, talk, bubble } from '../../engine/character.js';
import { makeVideo } from '../../engine/video.js';

const cast = [
  { skin: C.skin1, hair: 'side', hairColor: '#1c1b22', glasses: 'rect', outfit: { type: 'jacket', color: '#2a2932', shirt: '#4a4954' } },
  { skin: C.skin2, hair: 'curly', hairColor: '#6b4226', outfit: { type: 'plaid', color: '#7d9a6a' } },
  { skin: C.skin1, hair: 'sides', hairColor: '#bdb8ae', glasses: 'round', moustache: true, outfit: { type: 'shirt', color: '#a9c4e0' } },
  { skin: C.skin3, hair: 'short', hairColor: '#2a2932', outfit: { type: 'suit', color: C.navy, tie: C.red } },
  { skin: C.skin4, hair: 'bun', hairColor: '#1c1b22', outfit: { type: 'hoodie', color: C.purple } },
  { skin: C.skin1, hair: 'bob', hairColor: '#c9772f', outfit: { type: 'dress', color: C.teal } },
  { skin: C.skin2, hair: 'spiky', hairColor: '#e2b33c', outfit: { type: 'tee', color: C.orange } },
  { skin: C.skin1, hair: 'parted', hairColor: '#3a3942', beard: true, outfit: { type: 'apron', color: C.red } },
  { skin: C.skin2, hair: 'bald', outfit: { type: 'suit', color: C.grey5, tie: C.yellow } },
];
const moods = ['neutral', 'happy', 'worried', 'angry', 'surprised', 'sad', 'determined', 'smug', 'neutral'];
const arms = [['down', 'point'], ['hip', 'wave'], ['chin', 'down'], ['cross', 'cross'], ['cheer', 'cheer'], ['down', 'phone'], ['shrug', 'shrug'], ['table', 'table'], ['head', 'hip']];

export default ({ script, timings }) => makeVideo({ script, timings, captions: false, scenes: [{
  id: 'lineup', from: 0,
  render: (t) => {
    let s = bg(C.wall) + rect(-10, 1700, W + 20, 300, { fill: C.floor }) + line(0, 1700, W, 1700);
    cast.forEach((c, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      s += at({ x: 190 + col * 350, y: 560 + row * 560, s: 0.95 }, person(c, { ...idle(t, i), mood: moods[i], armL: arms[i][0], armR: arms[i][1], face: (col - 1) * -0.5, talk: i === 1 ? talk(t, 1) : 0, view: i === 8 ? 'back' : 'front', sweat: i === 2 ? 1 : 0, legs: i === 5 ? 'sit' : true }));
    });
    return s;
  },
}, {
  id: 'close', from: 2,
  render: (t) => bg('#cfd8d2') +
    at({ x: 300, y: 980, s: 2.1 }, person(cast[0], { ...idle(t, 1), mood: 'determined', armL: 'hip', armR: 'point', face: 0.3 })) +
    at({ x: 790, y: 980, s: 2.1 }, person(cast[3], { ...idle(t, 2), mood: 'happy', armL: 'chin', armR: 'down', face: -0.3, legs: true })) +
    at({ x: 300, y: 1880, s: 2.1 }, person(cast[1], { ...idle(t, 3), mood: 'surprised', armL: 'cheer', armR: 'wave', talk: 0.8 })) +
    at({ x: 790, y: 1880, s: 2.1 }, person(cast[4], { ...idle(t, 4), mood: 'worried', armL: 'face', armR: 'chest', sweat: 0.5 })),
}] });
