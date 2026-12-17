const A_GRADE = Object.freeze({ x: -127.25, near: 53.04, far: 70.28, half: 1.45, feather: 5 }), smooth = (t) => { const a = Math.max(0, Math.min(1, t)); return a * a * (3 - 2 * a); };
function blockAWalkGrade(x, z, oldY, base) {
 const { x: centre, near, far, half, feather } = A_GRADE, side = Math.abs(x - centre); if (z <= near || z >= far || side >= half + feather) return oldY;
 const span = far - near, t = (z - near) / span, a = base(x, near), b = base(x, far), d = 0.09, ga = (base(x, near + d) - base(x, near - d)) / (2 * d), gb = (base(x, far + d) - base(x, far - d)) / (2 * d), t2 = t * t, t3 = t2 * t, target = (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * span * ga + (-2 * t3 + 3 * t2) * b + (t3 - t2) * span * gb;
 return oldY + (target - oldY) * (1 - smooth((side - half) / feather));
}
export { A_GRADE, blockAWalkGrade };
