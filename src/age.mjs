function weatherMap(T) {
 const buf = new Uint8Array(1048576); let seed = 64; const rnd = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
 const sizes = [4, 8, 16, 32, 64, 128, 256], grids = sizes.map((s) => Float32Array.from({ length: s * s }, rnd)), masks = sizes.map((s) => s - 1), scales = sizes.map((s) => s / 512), wY = sizes.map((_, k) => Math.pow(0.74, k)), wS = sizes.map((_, k) => Math.pow(0.81, 6 - k));
 const [g0, g1, g2, g3, g4, g5, g6] = grids, [m0, m1, m2, m3, m4, m5, m6] = masks, [s0, s1, s2, s3, s4, s5, s6] = sizes, [sc0, sc1, sc2, sc3, sc4, sc5, sc6] = scales, [wy0, wy1, wy2, wy3, wy4, wy5, wy6] = wY, [ws0, ws1, ws2, ws3, ws4, ws5, ws6] = wS;
 for (let i = 0; i < 512 * 512; i++) {
  const u = i & 511, v = i >> 9; let y = 0, s = 0, x, yy, ix, iy, a, b, o, q, r, c, w;
  x = u * sc0; yy = v * sc0; ix = x | 0; iy = yy | 0; a = x - ix; b = yy - iy; o = ix & m0; q = (ix + 1) & m0; r = (iy & m0) * s0; c = ((iy + 1) & m0) * s0;
  w = (1 - b) * ((1 - a) * g0[o + r] + a * g0[q + r]) + b * ((1 - a) * g0[o + c] + a * g0[q + c]) - 0.5; y += w * wy0; s += w * ws0;
  x = u * sc1; yy = v * sc1; ix = x | 0; iy = yy | 0; a = x - ix; b = yy - iy; o = ix & m1; q = (ix + 1) & m1; r = (iy & m1) * s1; c = ((iy + 1) & m1) * s1;
  w = (1 - b) * ((1 - a) * g1[o + r] + a * g1[q + r]) + b * ((1 - a) * g1[o + c] + a * g1[q + c]) - 0.5; y += w * wy1; s += w * ws1;
  x = u * sc2; yy = v * sc2; ix = x | 0; iy = yy | 0; a = x - ix; b = yy - iy; o = ix & m2; q = (ix + 1) & m2; r = (iy & m2) * s2; c = ((iy + 1) & m2) * s2;
  w = (1 - b) * ((1 - a) * g2[o + r] + a * g2[q + r]) + b * ((1 - a) * g2[o + c] + a * g2[q + c]) - 0.5; y += w * wy2; s += w * ws2;
  x = u * sc3; yy = v * sc3; ix = x | 0; iy = yy | 0; a = x - ix; b = yy - iy; o = ix & m3; q = (ix + 1) & m3; r = (iy & m3) * s3; c = ((iy + 1) & m3) * s3;
  w = (1 - b) * ((1 - a) * g3[o + r] + a * g3[q + r]) + b * ((1 - a) * g3[o + c] + a * g3[q + c]) - 0.5; y += w * wy3; s += w * ws3;
  x = u * sc4; yy = v * sc4; ix = x | 0; iy = yy | 0; a = x - ix; b = yy - iy; o = ix & m4; q = (ix + 1) & m4; r = (iy & m4) * s4; c = ((iy + 1) & m4) * s4;
  w = (1 - b) * ((1 - a) * g4[o + r] + a * g4[q + r]) + b * ((1 - a) * g4[o + c] + a * g4[q + c]) - 0.5; y += w * wy4; s += w * ws4;
  x = u * sc5; yy = v * sc5; ix = x | 0; iy = yy | 0; a = x - ix; b = yy - iy; o = ix & m5; q = (ix + 1) & m5; r = (iy & m5) * s5; c = ((iy + 1) & m5) * s5;
  w = (1 - b) * ((1 - a) * g5[o + r] + a * g5[q + r]) + b * ((1 - a) * g5[o + c] + a * g5[q + c]) - 0.5; y += w * wy5; s += w * ws5;
  x = u * sc6; yy = v * sc6; ix = x | 0; iy = yy | 0; a = x - ix; b = yy - iy; o = ix & m6; q = (ix + 1) & m6; r = (iy & m6) * s6; c = ((iy + 1) & m6) * s6;
  w = (1 - b) * ((1 - a) * g6[o + r] + a * g6[q + r]) + b * ((1 - a) * g6[o + c] + a * g6[q + c]) - 0.5; y += w * wy6; s += w * ws6;
  buf[4 * i] = Math.max(0, Math.min(255, 128 + y * 155)), buf[4 * i + 1] = Math.max(0, Math.min(255, 128 + s * 136)), buf[4 * i + 2] = rnd() * 255, buf[4 * i + 3] = 255;
 }
 const t = new T.DataTexture(buf, 512, 512);
 return t.wrapS = t.wrapT = T.RepeatWrapping, t.generateMipmaps = !0, t.minFilter = T.LinearMipmapLinearFilter, t.magFilter = T.LinearFilter, t.needsUpdate = !0, t;
}
const patina = `
{
 vec3 pAge=cameraPosition-vViewPosition*mat3(viewMatrix);
 vec3 nAge=abs(normal*mat3(viewMatrix));
 float flatAge=smoothstep(.56,.9,nAge.y);
 vec2 uvAge=mix(vec2(pAge.x*.977+pAge.z*.815,pAge.y*.43),pAge.xz,flatAge);
 vec3 aaAge=texture2D(uAgeTex,uvAge*.141).rgb;
 vec3 bbAge=texture2D(uAgeTex,uvAge*.752+aaAge.rr*.064).rgb;
 // Both eras use the base grain. The third texture fetch and moss only
 // contribute during the fade and in 2126. Both guards are draw uniforms.
 diffuseColor.rgb *= .97+.14*(bbAge.g-.5)+.11*(bbAge.b-.5);
 // Reuse the existing mip-filtered fleck and dampness fields. World coordinates
 // keep the aggregate continuous across road strips and modular paving.
 float paveAge=flatAge*step(.89,(normal*mat3(viewMatrix)).y);
 paveAge*=1.-smoothstep(.065,.21,abs(diffuseColor.r-diffuseColor.b));
 paveAge*=smoothstep(.52,.83,roughnessFactor)*(1.-smoothstep(16.,43.,vViewPosition.z));
 float gritAge=(bbAge.b-.5)*.16+(aaAge.g-.5)*.11;
 diffuseColor.rgb*=1.+paveAge*gritAge;
 roughnessFactor=mix(roughnessFactor,clamp(roughnessFactor+gritAge*.71-.046,.04,1.),paveAge);
 float washAge=aaAge.r*.58+bbAge.r*.24+aaAge.g*.18;
 if(uCampusEra>0.0){
  float dampAge=smoothstep(.28,.68,washAge);
  float furAge=smoothstep(.53,.746,washAge+(bbAge.g-.5)*.28);
  float streakAge=texture2D(uAgeTex,uvAge*vec2(.57,.032)).g;
  float mossAge=clamp(furAge*.84+(1.-flatAge)*smoothstep(.34,.85,streakAge)*dampAge*.64,0.,.94);
  float ageValue=uCampusEra*(1.-.18*smoothstep(34.,90.,length(vViewPosition)));
  diffuseColor.rgb *= 1.-ageValue*(.136+.36*dampAge+.15*bbAge.g);
  float greyAge=dot(diffuseColor.rgb,vec3(.31,.57,.12));
  vec3 baseAge=mix(diffuseColor.rgb,vec3(greyAge)*vec3(.86,.93,.79),ageValue*.4);
  diffuseColor.rgb=mix(baseAge,vec3(.09,.134,.036)*(.34+bbAge.g)*(.68+greyAge),mossAge*ageValue);
  roughnessFactor = mix(roughnessFactor,.23+.29*bbAge.g,ageValue*dampAge*flatAge);
 }
 // Broken sheen on horizontal, upward-facing surfaces after a shower.
 if(uTwilight>0.0){
  float sheen=uTwilight*smoothstep(.42,.65,washAge)*smoothstep(.84,.98,(normal*mat3(viewMatrix)).y);
  roughnessFactor=mix(roughnessFactor,.23+.23*bbAge.r,sheen);
  diffuseColor.rgb*=1.-.23*sheen;
 }
}
`;
export { patina, weatherMap };
