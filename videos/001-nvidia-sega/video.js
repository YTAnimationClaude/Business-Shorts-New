// 001: How Sega Saved Nvidia. Assembles the shots and the music sections on the narration clock.
import { makeVideo, narration } from '../../engine/video.js';
import bookends from './scenes/bookends.js';
import origin from './scenes/origin.js';
import rescue from './scenes/rescue.js';

export default ({ script, timings }) => {
  const n = narration(script, timings);
  const all = [...bookends(n), ...origin(n), ...rescue(n)].sort((a, b) => a.from - b.from);
  const at = id => all.find(s => s.id === id).from;
  const music = [
    [0, 'intro'], [at('triangles'), 'tense'], [at('confess'), 'hold'], [at('yes'), 'lift'],
    [at('sixMonths'), 'tense'], [at('million'), 'lift'], [at('motto'), 'calm'], [at('loop'), 'intro'],
  ];
  return makeVideo({ script, timings, scenes: all, music, tail: 0.25 });
};
