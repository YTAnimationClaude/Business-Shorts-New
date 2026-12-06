// Rig test: a line-up of characters, moods and poses. Not a real video.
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

export default ({ script, timings }) => makeVideo({ script, timings, scenes: [{
  id: 'lineup', from: 0,
  render: (t) => {
    let s = bg(C.wall) + rect(-10, 1500, W + 20, 500, { fill: C.floor }) + line(0, 1500, W, 1500);
    cast.forEach((c, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      s += at({ x: 190 + col * 350, y: 520 + row * 500, s: 0.82 }, person(c, { ...idle(t, i), mood: moods[i], armL: arms[i][0], armR: arms[i][1], face: (col - 1) * -0.5, talk: i === 1 ? talk(t, 1) : 0, view: i === 8 ? 'back' : 'front', sweat: i === 2 ? 1 : 0 }));
    });
    s += bubble('We need the money.\nOr we die.', 760, 1150, { tx: 800, ty: 1000 });
    return s;
  },
}] });
