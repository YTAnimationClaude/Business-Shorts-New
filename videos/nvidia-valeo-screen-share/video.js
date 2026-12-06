// Nvidia's Worst Screen Share. Assembles the shots and the music sections on the narration clock.
import { makeVideo, narration } from '../../engine/video.js';
import call from './scenes/call.js';
import story from './scenes/story.js';
import law from './scenes/law.js';

export default ({ script, timings }) => {
  const n = narration(script, timings);
  const all = [...call(n), ...story(n), ...law(n)].sort((a, b) => a.from - b.from);
  const at = id => all.find(s => s.id === id).from;
  const music = [
    [0, 'intro'], [at('copy'), 'tense'], [at('project'), 'calm'], [at('minimize'), 'hold'], [at('recognize'), 'tense'],
    [at('sue'), 'tense'], [at('deny'), 'hold'], [at('settle'), 'lift'], [at('loop'), 'intro'],
  ];
  return makeVideo({ script, timings, scenes: all, music, tail: 0.25 });
};
