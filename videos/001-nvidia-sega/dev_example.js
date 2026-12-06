// Example dev entry: renders only some scenes so a scene file can be checked on its own.
//   node tools/render.cjs videos/001-nvidia-sega --entry dev_example.js --stills 4.2,5.5,7 --guides
import { makeVideo, narration } from '../../engine/video.js';
import { W, H, C, cam, at, tween, pop, text, ease } from '../../engine/core.js';
import { person, idle, talk, bubble } from '../../engine/character.js';
import { room, desk, mug, frame } from '../../engine/props/basics.js';
import { jensen } from './cast.js';

export default ({ script, timings }) => {
  const n = narration(script, timings);
  const from = n.start('L2') - 0.1, w = (id, word, nth) => n.word(id, word, nth) - from;   // local word times
  const example = {
    id: 'example', from,
    sfx: [[w('L2', '1993'), 'pop'], [w('L2', 'Denny'), 'ding', 0.7]],
    render(t, ctx) {
      const zoom = tween(t, 0, ctx.dur, 1.0, 1.07, ease.linear);                 // slow push-in
      return cam({ zoom, fx: 540, fy: 800 },
        room({ wall: '#d8cdb8', floorY: 1250 }),
        at({ x: 250, y: 520 }, frame(220, 170, { fill: C.teal })),
        at({ x: 540, y: 1130, s: 2.1 }, person(jensen, { ...idle(t, 1), legs: false, mood: t > w('L2', 'Denny') ? 'happy' : 'neutral', talk: talk(t, 1) * (t < 1.5 ? 1 : 0), armR: 'table', armL: 'table' })),
        at({ x: 540, y: 1150 }, desk(760, 500)),
        at({ x: 800, y: 1104, s: pop(t, w('L2', 'Denny')) }, mug({ steam: t })),
        at({ x: 200, y: 380, s: pop(t, w('L2', '1993')) }, text('1993', 0, 0, { size: 130, font: 'marker', fill: '#fff', outline: C.ink, ow: 18 })),
      );
    },
  };
  return makeVideo({ script, timings, scenes: [{ id: 'blank', from: 0, render: () => '' }, example] });
};
