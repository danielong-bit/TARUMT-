function traces(k) {
 const { piece, bar, box, rand } = k; k.set("after");
 for (const [x, z, h] of [[-46.25, 4.71, 3.05], [-46.21, -2.62, 3.18], [-48.683, 16.8, 2.424], [-54.35, 18.42, 3.085], [-56.49, 9.53, 3.143], [-51.59, 4.96, 3.04], [-40.994, 4.02, 3.86]])
  for (let strand = 0; strand < (k.lite ? 3 : 6); strand++) {
   const u = x + (rand() - 0.5) * 0.544, v = z + (rand() - 0.5) * 0.185; let prev = [u, h, v], n = 3 + Math.floor(rand() * 9); for (let i = 1; i <= n; i++) {
    const px = u + 0.068 * Math.sin(strand + i * 0.71), py = h - i * 0.165, pz = v + 0.048 * Math.cos(0.56 * i), b = [px, py, pz]; bar(prev, b, 0.012, 6379841, "paint"), prev = b;
    const s = i % 2 ? 1 : -1; piece("leaf", px + s * 0.062, py, pz, 0.191, 0.056, 0.103, i % 3 ? 6255683 : 6980932, "paint", s * 0.69, 0.953, -s * 0.63);
   }
  }
 for (const [x, z, s] of [[-43.41, 14.16, 0.82], [-54.15, 6.24, 0.71], [-49.77, -2.64, 0.61], [-45.19, -9.3, 0.695], [-55.31, 17.41, 0.601]]) {
  for (let i = 0; i < 11; i++) {
   const u = x + (rand() - 0.5) * 1.75 * s, v = z + (rand() - 0.5) * 1.14 * s;
   piece("leaf", u, 0.011 + i * 11e-5, v, 0.091 + 0.149 * rand(), 0.019, 0.078, rand() > 0.4 ? 9925431 : 6314543, "paint", rand() * Math.PI);
  }
  for (let i = 0; i < (k.lite ? 3 : 6); i++) {
   const u = x + (rand() - 0.5) * 1.19 * s, v = z + (rand() - 0.5) * 0.74 * s;
   piece("drum", u, 28e-4 + i * 27e-5, v, (0.77 + rand()) * s, 41e-4, (0.45 + rand() * 0.51) * s, 8556682, "rain", rand() * 0.186);
  }
 }
 for (const [x, z] of [[-53.42, -12.36], [-53.42, 1.28], [-53.42, 13.81]])
  box(x, 0.073, z, 0.407, 0.137, 0.409, 7565655, "coat");
}
export { traces };
