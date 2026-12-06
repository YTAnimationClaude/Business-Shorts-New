// Caption check: every caption chunk on a plain background.
import { makeVideo } from '../../engine/video.js';
import { bg, C } from '../../engine/core.js';
export default ({ script, timings }) => makeVideo({ script, timings, scenes: [{ id: 'plain', from: 0, render: () => bg(C.teal) }] });
