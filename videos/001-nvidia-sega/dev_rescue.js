// Dev entry: plays only the CONFESSION + RESCUE shots (L5-L8) from scenes/rescue.js.
//   node tools/render.cjs videos/001-nvidia-sega --entry dev_rescue.js --stills 20.3,21.4,22.5 --guides
import { makeVideo, narration } from '../../engine/video.js';
import rescue from './scenes/rescue.js';

export default ({ script, timings }) => {
  const n = narration(script, timings);
  const shots = rescue(n);
  const blank = (id, from) => ({ id, from, render: () => '' });
  return makeVideo({ script, timings, scenes: [blank('before', 0), ...shots, blank('after', n.start('L9') - 0.1)] });
};
