// Dev entry: only the set-up shots (leave, copy, project).
//   node tools/render.cjs videos/nvidia-valeo-screen-share --entry dev_story.js --stills 4.5,6.5,9.5,12 --guides
import { makeVideo, narration } from '../../engine/video.js';
import story from './scenes/story.js';
export default ({ script, timings }) => makeVideo({ script, timings, scenes: [{ id: 'pre', from: 0, render: () => '' }, ...story(narration(script, timings))] });
