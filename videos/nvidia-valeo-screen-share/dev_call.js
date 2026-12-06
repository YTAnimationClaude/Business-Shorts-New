// Dev entry: only the call shots (hook, share, minimize, recognize, loop).
//   node tools/render.cjs videos/nvidia-valeo-screen-share --entry dev_call.js --stills 0,2.4,19,21.8 --guides
import { makeVideo, narration } from '../../engine/video.js';
import call from './scenes/call.js';
export default ({ script, timings }) => makeVideo({ script, timings, scenes: call(narration(script, timings)) });
