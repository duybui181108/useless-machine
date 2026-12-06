// The only code that writes the Box's pose into the art (ADR 0001).
import { lidPolygons, SHOULDER, ELBOW, LEVER_PIVOT, ARM_IN, ARM_OUT, LEVER_OFF, LEVER_ON } from './geometry.js';

const f = n => n.toFixed(2);
const rot = (deg, [x, y]) => `rotate(${f(deg)} ${f(x)} ${f(y)})`;
// The monster's head sinks this far below its drawn (fully out) place. It stays hidden up to reach 0.3, where the
// Lid may still be only cracked, has its whole face out by 0.35 (troll-close stares out from there, horns under the
// 45-degree Lid's edge), and is all the way out from 0.7.
const HEAD_DOWN = 74, STARE = 18;
export const headDrop = r => r <= 0.3 ? HEAD_DOWN : r < 0.35 ? HEAD_DOWN - (r - 0.3) / 0.05 * (HEAD_DOWN - STARE)
  : r < 0.7 ? STARE - (r - 0.35) / 0.35 * STARE : 0;
// Googly eyes: the pupils jiggle (at most 1.5 units, inside the eye) as the Arm and the lever move.
const googly = (a, b) => `translate(${f(1.5 * Math.sin(a))} ${f(1.5 * Math.cos(b))})`;

export function createWriter(doc = document) {
  const el = id => doc.getElementById(id);
  const lidTop = el('lid-top'), lidEdge = el('lid-edge'), arm = el('arm'), fore = el('arm-fore'),
    lever = el('lever'), light = el('light'), rig = el('rig'), head = el('monster-head'),
    pupilL = el('pupil-l'), pupilR = el('pupil-r');
  const last = new Map(); // element -> last string written; each element gets exactly one value
  const set = (node, attr, v) => { if (last.get(node) !== v) { last.set(node, v); node.setAttribute(attr, v); } };

  return function write(p) {
    const lid = lidPolygons(p.lid);
    set(lidTop, 'points', lid.top);
    set(lidEdge, 'points', lid.edge);
    set(arm, 'transform', rot(ARM_IN + p.armReach * (ARM_OUT - ARM_IN), SHOULDER));
    set(fore, 'transform', rot(p.armAngle, ELBOW));
    // the head tilts the other way from the forearm: a dumb, sympathetic wobble
    if (head) set(head, 'transform', `translate(0 ${f(headDrop(p.armReach))}) rotate(${f(-0.6 * p.armAngle)} 150 192)`);
    if (pupilL) set(pupilL, 'transform', googly(23 * p.armReach + 0.2 * p.armAngle, 17 * p.armReach + 6 * p.lever));
    if (pupilR) set(pupilR, 'transform', googly(-19 * p.armReach + 1 + 7 * p.lever, 21 * p.armReach - 0.2 * p.armAngle));
    set(lever, 'transform', rot(LEVER_OFF + p.lever * (LEVER_ON - LEVER_OFF), LEVER_PIVOT));
    set(light, 'opacity', f(p.light));
    // 1 viewBox unit is 0.25 % of the square rig.
    const t = `translate(${f(p.boxX / 4)}%, ${f(p.boxY / 4)}%) rotate(${f(p.boxTilt)}deg)`;
    if (last.get(rig) !== t) { last.set(rig, t); rig.style.transform = t; }
  };
}
