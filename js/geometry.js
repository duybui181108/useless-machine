// Box geometry in viewBox units (viewBox 0 0 400 400).
// Box-local axes: x right, y up, z into depth. The front face is z = 0, the top face y = H.
// Moving art is drawn at HOME: the Arm folded, the lever OFF. Rotations are relative to that drawing.

// Cabinet oblique: depth drawn up-right at 30 degrees, half scale.
export const project = (x, y, z) => [70 + x + 0.433 * z, 330 - y - 0.25 * z];

// SVG rotate(deg cx cy) applied to a point (y down, so positive is clockwise on screen).
export function rotate([x, y], deg, [cx, cy]) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}

export const W = 220, H = 120, D = 150;
export const HOLE = { x0: 20, x1: 110, z0: 30, z1: 120 };
// The Lid overlaps the hole by 2 on the front and sides; it hinges on the hole's back edge.
const LID = { x0: 18, x1: 112, z0: 28, zb: HOLE.z1, t: 6 };

// The Arm and lever move in the plane z = ARM_Z, parallel to the screen, so 2D rotate() is exact.
const ARM_Z = 75;
export const CLIP_Y = project(0, H, ARM_Z)[1]; // the top-face line in that plane; the Arm is clipped below it

const f = n => n.toFixed(2);
const pts = list => list.map(p => f(p[0]) + ',' + f(p[1])).join(' ');

// top: [hinge-left, hinge-right, front-right, front-left]; edge: [front-right, front-left, then 6 units under each].
export function lidPolygons(deg) {
  const a = deg * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), { x0, x1, z0, zb, t } = LID;
  const y = H + (zb - z0) * s, z = zb - (zb - z0) * c; // front edge rotated about the hinge axis
  const top = [project(x0, H, zb), project(x1, H, zb), project(x1, y, z), project(x0, y, z)];
  // The thickness runs along the Lid's inward normal (-cos, -sin) in (y, z).
  const edge = [top[2], top[3], project(x0, y - t * c, z - t * s), project(x1, y - t * c, z - t * s)];
  return { top: pts(top), edge: pts(edge) };
}

// Lever: a 30-unit bat on the top face right of the hole, OFF tilted 25 deg right, ON 25 deg left (toward the hole).
const LEVER_LEN = 30, LEVER_TILT = 25;
export const LEVER_PIVOT = project(170, H, ARM_Z);
export const LEVER_OFF = 0, LEVER_ON = -2 * LEVER_TILT;
export const leverDeg = lever => LEVER_OFF + lever * (LEVER_ON - LEVER_OFF);
export const LEVER_TIP_HOME = rotate([LEVER_PIVOT[0], LEVER_PIVOT[1] - LEVER_LEN], LEVER_TILT, LEVER_PIVOT);
export const leverTip = lever => rotate(LEVER_TIP_HOME, leverDeg(lever), LEVER_PIVOT);

// Arm: designed in its OUT pose (upper arm up through the hole, forearm hooked right onto the lever tip at ON),
// then folded back by ARM_OUT degrees to HOME, where all of it lies below CLIP_Y.
export const SHOULDER = project(108, 60, ARM_Z);
export const ARM_IN = 0, ARM_OUT = 95; // clockwise out, so past full reach the fingertip pushes the lever right
export const armDeg = armReach => ARM_IN + armReach * (ARM_OUT - ARM_IN);
export const ELBOW = rotate(project(60, 128, ARM_Z), -ARM_OUT, SHOULDER);
export const ARM_TIP_HOME = rotate(leverTip(1), -ARM_OUT, SHOULDER);

export function armTip({ armReach = 0, armAngle = 0 }) {
  return rotate(rotate(ARM_TIP_HOME, armAngle, ELBOW), armDeg(armReach), SHOULDER);
}
