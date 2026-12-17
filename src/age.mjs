function weatherMap(T) {
 const buf = new Uint8Array(1048576); let seed = 64; const rnd = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296, levels = [4, 8, 16, 32, 64, 128, 256].map((s) => {
  const d = Float32Array.from({ length: s * s }, rnd), at = (x, y) => d[x % s + s * (y % s)]; return (u, v) => {
   const x = u * s / 512, y = v * s / 512, i = x | 0, j = y | 0, a = x - i, b = y - j; return (1 - b) * ((1 - a) * at(i, j) + a * at(i + 1, j)) + b * ((1 - a) * at(i, j + 1) + a * at(i + 1, j + 1));
  };
 }); for (let i = 0; i < 512 * 512; i++) {
  let u = i % 512, v = i / 512 | 0, y = 0, s = 0; for (let k = 0; k < 7; k++) { const a = levels[k](u, v) - 0.5; y += a * Math.pow(0.74, k), s += a * Math.pow(0.81, 6 - k); }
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
 float washAge=aaAge.r*.58+bbAge.r*.24+aaAge.g*.18;
 float dampAge=smoothstep(.28,.68,washAge);
 float furAge=smoothstep(.53,.746,washAge+(bbAge.g-.5)*.28);
 float streakAge=texture2D(uAgeTex,uvAge*vec2(.57,.032)).g;
 float mossAge=clamp(furAge*.84+(1.-flatAge)*smoothstep(.34,.85,streakAge)*dampAge*.64,0.,.94);
 float ageValue=uCampusEra*(1.-.18*smoothstep(34.,90.,length(vViewPosition)));
 diffuseColor.rgb *= .97+.14*(bbAge.g-.5)+.11*(bbAge.b-.5);
 diffuseColor.rgb *= 1.-ageValue*(.136+.36*dampAge+.15*bbAge.g);
 float greyAge=dot(diffuseColor.rgb,vec3(.31,.57,.12));
 vec3 baseAge=mix(diffuseColor.rgb,vec3(greyAge)*vec3(.86,.93,.79),ageValue*.4);
 diffuseColor.rgb=mix(baseAge,vec3(.09,.134,.036)*(.34+bbAge.g)*(.68+greyAge),mossAge*ageValue);
 roughnessFactor = mix(roughnessFactor,.23+.29*bbAge.g,ageValue*dampAge*flatAge);
 // Broken sheen on horizontal, upward-facing surfaces after a shower.
 float sheen=uTwilight*smoothstep(.42,.65,washAge)*smoothstep(.84,.98,(normal*mat3(viewMatrix)).y);
 roughnessFactor=mix(roughnessFactor,.23+.23*bbAge.r,sheen);
 diffuseColor.rgb*=1.-.23*sheen;
}
`;
export { patina, weatherMap };
