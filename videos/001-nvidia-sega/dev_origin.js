// Dev entry for the origin builder's shots (L2-L4): diner, nv1, triangles, flop, segaDeal, doomed.
//   node tools/render.cjs videos/001-nvidia-sega --entry dev_origin.js --stills 4.3,6,7.6 --guides --scale 0.5
import { makeVideo, narration } from '../../engine/video.js';
import origin from './scenes/origin.js';

export default ({ script, timings }) => {
  const n = narration(script, timings);
  const blank = (id, from) => ({ id, from, render: () => '' });
  // the next builder's shots start at L5; a blank stands in for them so our last shot gets its real length
  return makeVideo({ script, timings, scenes: [blank('before', 0), ...origin(n), blank('after', n.start('L5') - 0.1)] });
};
