// Cast for video 001. Likenesses are loose caricatures drawn with the house rig.
import { C } from '../../engine/core.js';

export const jensen = { skin: C.skin1, hair: 'side', hairColor: '#1c1b22', glasses: 'rect', outfit: { type: 'jacket', color: '#2a2932', shirt: '#4b4a55' } };
export const jensenNow = { ...jensen, hairColor: '#c9c6c0' };            // decades later: grey hair, same jacket
export const chris = { skin: C.skin1, hair: 'parted', hairColor: '#6b4226', moustache: true, outfit: { type: 'plaid', color: '#7d9a6a' } };
export const curtis = { skin: C.skin2, hair: 'curly', hairColor: '#a8763e', glasses: 'round', outfit: { type: 'shirt', color: '#a9c4e0' } };
export const irimajiri = { skin: C.skin1, hair: 'short', hairColor: '#5b5a60', glasses: 'round', outfit: { type: 'suit', color: C.navy, tie: C.red } };
// background staff / crowd
const SK = [C.skin1, C.skin2, C.skin3, C.skin4], HR = ['short', 'curly', 'bob', 'spiky', 'bun', 'parted', 'bald'], HC = ['#1c1b22', '#6b4226', '#c9772f', '#e2b33c', '#3a3942'];
const OC = [C.blue, C.teal, C.orange, C.purple, C.red, C.green, C.grey3], OT = ['shirt', 'tee', 'hoodie', 'shirt', 'tee'];
export const extra = (i) => ({ skin: SK[i % 4], hair: HR[(i * 3 + 1) % 7], hairColor: HC[(i * 2) % 5], glasses: i % 4 === 1 ? 'round' : false, outfit: { type: OT[i % 5], color: OC[(i * 5 + 2) % 7] } });
