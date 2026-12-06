// Cast for "Nvidia's Worst Screen Share". Nobody here is a likeness of a real person: the engineer is
// unnamed and drawn generically; the others are invented stand-ins (call attendees, judges, a spokesperson).
import { C } from '../../engine/core.js';

// the engineer: short dark hair, trimmed beard, teal plaid shirt (same all video)
export const engineer = { skin: C.skin3, hair: 'short', hairColor: '#1c1b22', beard: true, outfit: { type: 'plaid', color: '#4f8f95' } };
export const engineerBadge = { ...engineer, outfit: { ...engineer.outfit, badge: true } };
// the parts maker's engineers on the call
export const valeoA = { skin: C.skin1, hair: 'parted', hairColor: '#6b4226', glasses: 'round', outfit: { type: 'shirt', color: '#a9c4e0' } };
export const valeoB = { skin: C.skin2, hair: 'bob', hairColor: '#c9772f', outfit: { type: 'tee', color: '#e8893a', print: false } };
export const valeoC = { skin: C.skin1, hair: 'sides', hairColor: '#8d8a86', moustache: true, outfit: { type: 'suit', color: '#5b5a60', tie: '#3fae6a' } };
export const valeoD = { skin: C.skin4, hair: 'curly', hairColor: '#1c1b22', glasses: 'rect', outfit: { type: 'hoodie', color: '#3fae6a' } };
// Nvidia's side
export const spokes = { skin: C.skin2, hair: 'side', hairColor: '#3a3942', glasses: 'rect', outfit: { type: 'suit', color: '#2a2932', tie: '#76b82a' } };
export const nvMate = { skin: C.skin1, hair: 'spiky', hairColor: '#e2b33c', outfit: { type: 'hoodie', color: '#76b82a' } };
// judges and lawyers
export const judgeDE = { skin: C.skin1, hair: 'sides', hairColor: '#c9c6c0', glasses: 'round', outfit: { type: 'suit', color: '#1f1e26', shirt: '#fbf8f0', tie: '#fbf8f0' } };
export const judgeUS = { skin: C.skin3, hair: 'bun', hairColor: '#3a3942', glasses: 'rect', outfit: { type: 'suit', color: '#1f1e26', shirt: '#fbf8f0', tie: '#1f1e26' } };
export const lawyer = { skin: C.skin2, hair: 'parted', hairColor: '#1c1b22', outfit: { type: 'suit', color: C.navy, tie: '#3fae6a' } };
export const officer = { skin: C.skin1, hair: 'cap', hairColor: '#2c4a78', outfit: { type: 'jacket', color: '#2c4a78', shirt: '#4a7fc1' } };
