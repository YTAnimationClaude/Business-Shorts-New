// Dev entry for the bookend shots only (hook, launch, ending/loop). The middle of the video is left out,
// so hookCliff simply runs on until the payroll shot here.
//   node tools/render.cjs videos/001-nvidia-sega --entry dev_bookends.js --stills 0,0.5,1.2 --guides
import { makeVideo, narration } from '../../engine/video.js';
import bookends from './scenes/bookends.js';

export default ({ script, timings }) => {
  const n = narration(script, timings);
  return makeVideo({ script, timings, scenes: bookends(n) });
};
