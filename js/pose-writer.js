// The only code that writes the Box's pose into the art (ADR 0001).
import { lidPolygons, SHOULDER, ELBOW, LEVER_PIVOT, armDeg, leverDeg } from './geometry.js';

const f = n => n.toFixed(2);
const rot = (deg, [x, y]) => `rotate(${f(deg)} ${f(x)} ${f(y)})`;

export function createWriter(doc = document) {
  const el = id => doc.getElementById(id);
  const lidTop = el('lid-top'), lidEdge = el('lid-edge'), arm = el('arm'), fore = el('arm-fore'),
    lever = el('lever'), light = el('light'), rig = el('rig');
  const last = new Map(); // element -> last string written; each element gets exactly one value
  const set = (node, attr, v) => { if (last.get(node) !== v) { last.set(node, v); node.setAttribute(attr, v); } };

  return function write(p) {
    const lid = lidPolygons(p.lid);
    set(lidTop, 'points', lid.top);
    set(lidEdge, 'points', lid.edge);
    set(arm, 'transform', rot(armDeg(p.armReach), SHOULDER));
    set(fore, 'transform', rot(p.armAngle, ELBOW));
    set(lever, 'transform', rot(leverDeg(p.lever), LEVER_PIVOT));
    set(light, 'opacity', f(p.light));
    // 1 viewBox unit is 0.25 % of the square rig.
    const t = `translate(${f(p.boxX / 4)}%, ${f(p.boxY / 4)}%) rotate(${f(p.boxTilt)}deg)`;
    if (last.get(rig) !== t) { last.set(rig, t); rig.style.transform = t; }
  };
}
