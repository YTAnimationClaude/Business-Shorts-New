import { makeVideo, narration } from '../../engine/video.js';
import { C, at, bg, text } from '../../engine/core.js';
import { ball3d, graphicsCard, crtMonitor, gameConsole, cardboardBox, chip, pegboard, keyboard, solderingIron, gamepad } from '../../engine/props/tech.js';
export default ({ script, timings }) => {
  const gallery = { id: 'g', from: 0, captions: false, render(t) {
    return bg('#d9d2c2') +
      at({ x: 270, y: 300 }, ball3d({ kind: 'quad', r: 170, rot: t * 0.6 })) +
      at({ x: 790, y: 300 }, ball3d({ kind: 'tri', r: 170, rot: t * 0.6 })) +
      at({ x: 290, y: 820 }, crtMonitor({ screen: ball3d({ kind: 'quad', r: 100, rot: t, noShadow: true }) })) +
      at({ x: 780, y: 700 }, graphicsCard({ sticker: 'NV1' })) +
      at({ x: 300, y: 1200 }, gameConsole({})) +
      at({ x: 800, y: 1200 }, cardboardBox({ label: 'NV1', mark: 'RETURNED' })) +
      at({ x: 60, y: 1300 }, pegboard()) +
      at({ x: 800, y: 1450 }, chip({ size: 140, label: 'NV2' })) +
      at({ x: 800, y: 1700 }, keyboard({})) + at({ x: 600, y: 1800 }, solderingIron()) + at({x: 900, y:1600}, gamepad({})) +
      at({ x: 270, y: 1700 }, `<rect x="-200" y="-200" width="400" height="400" fill="#2c5d9e"/>` + ball3d({ kind: 'quad', r: 150, rot: t, lines: 'white' }));
  } };
  return makeVideo({ script, timings, scenes: [gallery] });
};
