function panel(T, w, h, paint, repeat = [1, 1], lite = !1) {
 if (typeof document > "u" || !document.createElement) return null; const tile = document.createElement("canvas"); tile.width = w, tile.height = h; const c = tile.getContext?.("2d", { willReadFrequently: !0 });
 if (!c?.createLinearGradient) return null; paint(c, w, h); const tx = new T.CanvasTexture(tile);
 return tx.colorSpace = T.SRGBColorSpace, tx.anisotropy = lite ? 2 : 4, repeat.some((x) => x !== 1) && (tx.wrapS = tx.wrapT = T.RepeatWrapping), tx.repeat.set(...repeat), tx;
}
function grain(c, w, h, rand, amount) {
 const img = c.getImageData(0, 0, w, h), p = img.data; for (let j = 0; j < p.length; j += 4) { const d = (rand() - 0.5) * amount; p[j] += d, p[j + 1] += d, p[j + 2] += d; }
 c.putImageData(img, 0, 0);
}
function random(seed) { let x = seed >>> 0; return () => (x ^= x << 13, x ^= x >>> 17, x ^= x << 5, (x >>> 0) * 23283064365386963e-26); }
function libraryPaint(T, lite) {
 const r = random(3241953331), brick = panel(T, 384, 256, (c, w, h) => {
  c.fillStyle = "#c29f86", c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) for (let j = -1; j < 8; j++) {
   const x = j * 48 + i % 2 * 24 + 1, y = i * 16 + 1, R = 147 + r() * 33, G = 71 + r() * 23, B = 49 + r() * 24;
   c.fillStyle = "rgb(" + R + "," + G + "," + B + ")", c.fillRect(x, y, 46.4, 14.3), c.fillStyle = "rgba(67,35,23,.31)", c.fillRect(x, y, 46.4, 1.4), c.fillStyle = "rgba(248,210,183,.18)", c.fillRect(x, y + 13, 46.4, 1.3);
   for (let k = 0; k < 4; k++)
    c.fillStyle = "rgba(248,206,155,.1)", c.fillRect(x + 2 + r() * 35, y + 1 + r() * 10, 1 + r() * 6, 0.5 + r() * 1.8);
  }
  grain(c, w, h, r, 18);
 }, [1, 1], lite); brick && (brick.wrapS = brick.wrapT = T.RepeatWrapping); const plaster = panel(T, 256, 256, (c, w, h) => {
  c.fillStyle = "#ffffff", c.fillRect(0, 0, w, h);
  for (let i = 0; i < 92; i++) { const x = r() * w, y = r() * h; c.fillStyle = "rgba(110,85,61," + (0.012 + r() * 0.035) + ")", c.fillRect(x, y, 2 + r() * 5, 5 + r() * 39); }
  grain(c, w, h, r, 16);
 }, [2, 2], lite), oak = panel(T, 256, 256, (c, w, h) => {
  c.fillStyle = "#fceed9", c.fillRect(0, 0, w, h); for (let i = 0; i < 530; i++) {
   const y = r() * h, x = r() * w - 50;
   c.strokeStyle = "rgba(113,60,26," + (0.012 + r() * 0.102) + ")", c.lineWidth = r() * 1.15 + 0.21, c.beginPath(), c.moveTo(x, y), c.bezierCurveTo(x + 40, y + 0.4, x + 73, y - 2, x + 125, y + 0.1), c.stroke();
  }
  grain(c, w, h, r, 9);
 }, [1, 1], lite), glass = panel(T, 128, 256, (c, w, h) => {
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#798ca1"), sky.addColorStop(0.42, "#526679"), sky.addColorStop(0.7, "#354957"), sky.addColorStop(1, "#172634"), c.fillStyle = sky, c.fillRect(0, 0, w, h);
  for (let i = 0; i < 50; i++)
   c.fillStyle = "rgba(255,248,220," + r() * 0.046 + ")", c.fillRect(r() * w, 0, 0.3 + r() * 2, h);
  const edge = c.createLinearGradient(0, 0, w, 0);
  edge.addColorStop(0, "rgba(15,23,30,.39)"), edge.addColorStop(0.08, "rgba(0,0,0,0)"), edge.addColorStop(0.95, "rgba(0,0,0,0)"), edge.addColorStop(1, "rgba(11,19,24,.32)"), c.fillStyle = edge, c.fillRect(0, 0, w, h), grain(c, w, h, r, 6);
 }, [1, 1], lite); return { oak, glass, brick, plaster };
}
function libraryFloor(T, lite, contacts) {
 const r = random(1476009232), s = lite ? 24 : 48; return panel(T, 24 * s, 33 * s, (c, w, h) => {
  c.scale(s, s), c.translate(12, 16.5); const rect = (x, z, a, d, color) => { c.fillStyle = color, c.fillRect(x, z, a, d); }; rect(-12, -16.5, 24, 33, "#ab9c87");
  for (let i = 0; i < 40; i++) for (let j = 0; j < 55; j++) {
   const u = -12 + i * 0.6, v = -16.5 + j * 0.6, shelf = v < 4.5, l = (shelf ? 78 : 83) + r() * 5.5;
   rect(u + 9e-3, v + 9e-3, 0.582, 0.582, "hsl(" + (shelf ? 43 : 38) + "," + (shelf ? 14 : 29) + "%," + l + "%)"), rect(u + 0.014, v + 3e-3, 0.57, 0.017, "rgba(255,255,247,.47)"), r() < 0.03 && rect(u + 0.11, v + 0.12, 0.32, 0.018, "rgba(85,74,51,.13)");
  }
  function oakField(u, v, a, d) {
   c.save(), c.beginPath(), c.rect(u, v, a, d), c.clip(), c.translate(u, v), c.rotate(0.15), rect(-2, -3, a + 4, d + 6, "#a67a52");
   for (let iz = -6; iz < d + 4; iz++) for (let ix = -4; ix < a + 4; ix++) {
    c.save(), c.translate(ix, iz), iz + ix & 1 && (c.rotate(Math.PI * 0.5), c.translate(0, -1)); for (let i = 0; i < 6; i++) {
     const y = i / 6; rect(3e-3, y + 5e-3, 0.994, 0.158, "hsl(" + (28 + r() * 5) + "," + (37 + r() * 9) + "%," + (58 + r() * 11) + "%)");
     for (let k = 0; k < 5; k++) rect(r() * 0.45, y + 0.02 + r() * 0.11, r() * 0.51, 0.012, "rgba(83,48,18,.1)");
    }
    c.restore();
   }
   c.restore();
  }
  oakField(-11.48, 8.4, 8.55, 5.88), oakField(2.93, 8.4, 8.55, 5.88), oakField(-11.48, -15.8, 22.96, 8.1), rect(3.02, -1.13, 8.45, 4.9, "#7c7876");
  for (let i = 0; i < 12; i++) rect(3.03 + i * 0.74, -1.13, 0.02, 4.9, "rgba(55,55,57,.09)");
  function stain(u, v, rx, rz, color, core = 0) {
   if (rx < 0.01 || rz < 0.01) return; c.save(), c.translate(u, v), c.scale(rx, rz); const g = c.createRadialGradient(0, 0, core, 0, 0, 1);
   g.addColorStop(0, color), g.addColorStop(1, "rgba(0,0,0,0)"), c.fillStyle = g, c.fillRect(-1, -1, 2, 2), c.restore();
  }
  const glow = c.createLinearGradient(0, 12.5, 0, 16.5);
  glow.addColorStop(0, "rgba(255,255,255,0)"), glow.addColorStop(0.52, "rgba(255,247,226,.24)"), glow.addColorStop(1, "rgba(241,215,178,.5)"), c.fillStyle = glow, c.fillRect(-12, 12.5, 24, 4);
  for (const u of [-8, -5, -2.4, 2.4, 5, 8])
   stain(u, 7, 2.1, 2, "rgba(255,208,113,.22)"), stain(u, 1.9, 1.55, 3, "rgba(242,249,255,.2)");
  for (const [u, v, width, depth, weight] of contacts)
   stain(u, v, width * 0.77 + 0.41, depth * 0.75 + 0.31, "rgba(53,35,19," + weight * 0.31 + ")", 0.09), stain(u, v, width * 0.56 + 0.11, depth * 0.56 + 0.08, "rgba(35,22,14," + weight * 0.41 + ")", 0.36);
  for (const sgn of [-1, 1])
   stain(sgn * 11.72, 0, 0.63, 17, "rgba(34,27,19,.57)", 0.71), stain(0, sgn * 15.84, 12, 0.6, "rgba(29,22,16,.42)", 0.48);
  for (let i = 0; i < 140; i++) {
   const u = r() * 21.6 - 10.8, v = r() * 24 - 10;
   c.strokeStyle = "rgba(61,59,49," + (0.013 + r() * 0.064) + ")", c.lineWidth = 0.018, c.beginPath(), c.arc(u, v, 0.06 + r() * 0.16, 0.25, 1.8), c.stroke();
  }
  grain(c, w, h, r, 7);
 }, [1, 1], lite);
}
function signageAtlas(T, lite) {
 const tiles = {
  tower: [0, 0, 678, 86], mural: [682, 0, 342, 86], entrance: [0, 88, 1024, 145], chill: [0, 235, 512, 152], sunny: [514, 235, 510, 152], lounge: [0, 389, 512, 178], counter: [515, 389, 253, 74], counterSub: [770, 389, 254, 74], room: [515, 465, 509, 102],
  g: [0, 569, 128, 128], books: [132, 569, 244, 88], open: [132, 659, 244, 78], menu: [515, 569, 509, 386], returnSkin: [378, 569, 134, 168], reader: [0, 740, 245, 275], campus: [248, 740, 264, 275],
  drop: [515, 957, 168, 65], checkout: [685, 957, 168, 65], discover: [855, 957, 168, 65]
 }, scale = lite ? 1 : 1.5, dim = 1024 * scale, sheet = panel(T, dim, dim, (c) => {
  c.scale(scale, scale), c.textAlign = "center", c.textBaseline = "middle"; const words = (id, rows, font, h2, color = "#f9f8ed", bg = null, relief = !1) => {
   const [x2, y2, w2, d] = tiles[id]; c.save(), c.translate(x2, y2), bg && (c.fillStyle = bg, c.fillRect(2, 2, w2 - 4, d - 4)); for (let i = 0; i < rows.length; i++) {
    const label = rows[i], a = (i + 0.5) * d / rows.length;
    c.font = font.replace("$", h2), relief && (c.fillStyle = "rgba(42,28,16,.4)", c.fillText(label, w2 * 0.5 - 5, a + h2 * 0.086, w2 * 0.965), c.fillStyle = "#194970", c.fillText(label, w2 * 0.5 - 2.4, a + h2 * 0.047, w2 * 0.965)), c.fillStyle = color, c.fillText(label, w2 * 0.5, a, w2 * 0.965);
   }
   c.restore();
  };
  words("tower", ["BANGUNAN TAN SRI LEE SAN CHOON"], "bold $px Arial,sans-serif", 59, "#1a3d6e", null, !0), words("entrance", ["PERPUSTAKAAN"], "900 $px Arial,sans-serif", 141, "#2e82cc", null, !0), words("chill", ["i CHILL"], "900 $px Georgia,serif", 137, "#ddfaff"), words("sunny", ["Sunny Dae"], "italic $px Georgia,serif", 88, "#87662e"), words("lounge", ["WAITING", "LOUNGE"], "italic bold $px Georgia,serif", 74, "#28242a"), words("counter", ["SERVICE"], "bold $px Arial,sans-serif", 48, "#b18a4c"), words("counterSub", ["COUNTER"], "bold $px Arial,sans-serif", 48, "#b18a4c"), words("room", ["DISCUSSION ROOMS"], "bold $px Georgia,serif", 52, "#1d3766"), words("g", ["G"], "bold $px Arial,sans-serif", 108, "#084972"), words("books", ["TAR UMT    \u2022    LIBRARY"], "bold $px Arial,sans-serif", 30), words("open", ["ORDER HERE"], "bold $px Arial,sans-serif", 40, "#f4f3de", "#272121"), words("drop", ["BOOK DROP"], "bold $px Arial,sans-serif", 25, "#faf1ff", "#623871"), words("checkout", ["SELF-CHECK"], "bold $px Arial,sans-serif", 24, "#f3faf9", "#234e73"), words("discover", ["iDiscover"], "bold $px Georgia,serif", 29, "#fefaf2", "#18466a"), c.save(), c.translate(378, 569), c.beginPath(), c.rect(2, 2, 130, 164), c.clip(), c.fillStyle = "#b6a4ce", c.fillRect(0, 0, 134, 106), c.fillStyle = "#ddd8db", c.fillRect(0, 106, 134, 62);
  for (let j = 0; j < 9; j++) {
   c.lineWidth = 1.6, c.strokeStyle = "#4a3260", c.beginPath(), c.moveTo(0, 83 + j * 2), c.bezierCurveTo(76, 25 + j * 4, 76, 131 - j * 5, 136, 92 - j * 3), c.stroke(), c.beginPath(), c.arc(96, 131, 11 + j * 3.4, j * 0.15, Math.PI * 1.91), c.lineWidth = 2.25, c.strokeStyle = ["#473274", "#6a5296", "#9881af"][j % 3], c.stroke(), c.fillStyle = "#4c376e";
   for (let i = 0; i < j + 1; i++) c.fillRect(131 - i * 4.5, 4 + j * 3.4 - i * 2.04, 2.7, 1.7);
  }
  c.translate(27, 138), c.rotate(-Math.PI * 0.5), c.fillStyle = "#5a315f", c.font = "italic bold 13px Georgia,serif", c.fillText("Bookdrop", 0, 0, 57), c.restore(); const [x, y, w, h] = tiles.menu;
  c.save(), c.translate(x, y), c.fillStyle = "#211f1d", c.fillRect(2, 2, w - 4, h - 4), c.strokeStyle = "#b89b67", c.lineWidth = 3, c.strokeRect(10, 10, w - 20, h - 20), c.font = "italic bold 36px Georgia,serif", c.fillStyle = "#ffefcf", c.fillText("DRINKS", 120, 40), c.fillText("FOOD", 379, 40), c.fillRect(250, 26, 2, h - 52), c.fillRect(30, 69, w - 60, 1.7), c.textAlign = "left", c.font = "italic 23px Georgia,serif";
  for (const [i, a] of ["Coffee", "Milk tea", "Matcha", "Espresso", "Ice chocolate", "Tea", "Iced latte", "Lemon", "Milk"].entries())
   c.fillStyle = i % 3 ? "#d7e2c4" : "#e5ba9f", c.fillText(a, 28, 96 + i * 29, 185), c.fillStyle = i % 2 ? "#f6ebc3" : "#cfddd8", c.fillText(["Toasties", "Bagel", "Panini", "Pasta", "Sandwich", "Croissant", "Cake", "Pastries", "Cookies"][i], 271, 96 + i * 29, 180);
  c.restore(); const poster = (id, bg, ink, title, sub, bands) => {
   const [x2, y2, w2, h2] = tiles[id]; c.save(), c.translate(x2, y2), c.beginPath(), c.rect(2, 2, w2 - 4, h2 - 4), c.clip(), c.fillStyle = bg, c.fillRect(0, 0, w2, h2); for (let i = 0; i < 10; i++)
    c.strokeStyle = bands[i % bands.length], c.lineWidth = 7, c.beginPath(), c.arc(225, 192, 120 - i * 12, 0, Math.PI * 2), c.stroke();
   c.fillStyle = ink, c.textAlign = "left", c.font = "bold 19px Arial,sans-serif", c.fillText("TAR UMT", 14, 20), c.font = "bold 47px Georgia,serif", c.fillText(title, 12, 68, w2 - 26), c.font = "19px Arial,sans-serif", c.fillText(sub, 14, 103, w2 - 30), c.restore();
  };
  // Reuse the public lettering atlas for the approach mural.
  c.save(); c.translate(682,0); c.beginPath(); c.rect(0,0,342,86); c.clip();
  c.fillStyle="#103769"; c.fillRect(0,0,342,86);
  for(const [i,color] of ["#009ec8","#f5b82e","#ec4e42","#823785"].entries()){
   c.fillStyle=color; c.beginPath(); c.arc(326,119,141-i*24,0,Math.PI*2); c.fill();
  }
  c.fillStyle="#ffffff"; c.font="900 38px Arial"; c.fillText("TAR UMT",100,34);
  c.font="bold 12px Arial"; c.fillText("B E Y O N D   E D U C A T I O N",100,64,174);
  for(let i=0;i<11;i++)c.fillRect(220+11*i,62-(i*17)%43,8,70);
  c.restore();
  poster("reader", "#f4d6ad", "#5e3b2e", "Read.", "Reflect. Share.", ["#bc542e", "#eba454", "#112f38"]), poster("campus", "#244251", "#fce9cb", "iDiscover", "Library search", ["#8cb1a8", "#f6bf68", "#337384"]);
 }, [1, 1], lite); return { tiles, sheet };
}
const libraryBake = { sw: 40, sh: 29, nw: 11, nh: 8, scale: 2.4958973, floor: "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", probe: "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" };
function installLibraryLighting(e, A, P, t, w, B, getLibraryDatum = () => 0) {
 const ww = libraryBake; if (typeof document > "u") return;
 const i = { uLibAnchor: { value: new e.Vector2(...t) }, uLibDatum: { value: 0 }, uLibPhase: { value: 0 }, uLibScale: { value: ww?.scale ?? 1 } }; if (ww) {
  const D = (r, o, a) => {
   const c = atob(ww[r]); if (c.length !== o * a * 4) throw Error("Invalid Library " + r + " atlas");
   const C = Uint8Array.from(c, (g) => g.charCodeAt(0)), Q = new e.DataTexture(C, o, a, e.RGBAFormat, e.UnsignedByteType);
   return Q.name = "Library \xB7 indirect " + r, Q.minFilter = Q.magFilter = e.LinearFilter, Q.generateMipmaps = !1, Q.needsUpdate = !0, { value: Q };
  }; i.uLibFloor = D("floor", ww.sw, ww.sh * 2), i.uLibProbes = D("probe", ww.nw, ww.nh * 12);
 }
  const n = `
  uniform vec2 uLibAnchor;
  uniform float uLibDatum;
  uniform float uLibPhase;
  uniform float uLibScale;
  #ifdef LIB_BAKED
  uniform sampler2D uLibFloor;
  uniform sampler2D uLibProbes;
  vec3 libLookup(sampler2D tex, vec2 st){
    vec3 a=textureLod(tex,st,0.).rgb;
    vec3 b=textureLod(tex,st+vec2(0.,.5),0.).rgb;
    return mix(a*a,b*b,uLibPhase)*uLibScale;
  }
  vec3 libIndirect(vec2 p, vec3 wn){
    #ifdef LIB_FLOOR
      vec2 st=clamp(p/vec2(33.,24.)+.5,vec2(.5/40.,.5/29.),vec2(1.-.5/40.,1.-.5/29.));
      return libLookup(uLibFloor,vec2(st.x,st.y*.5));
    #else
      vec2 q=clamp((p+vec2(15.,10.5))/3.,vec2(0.),vec2(10.,7.))+.5;
      vec2 uv=q/vec2(11.,96.);
      vec3 lobe=step(wn,vec3(0.))+vec3(0.,2.,4.);
      vec3 ww=wn*wn;
      #ifdef LIB_LITE
        float top=ww.y>ww.x?lobe.y:lobe.x;
        float lob=ww.z>max(ww.x,ww.y)?lobe.z:top;
        return libLookup(uLibProbes,uv+vec2(0.,lob/12.));
      #else
        return libLookup(uLibProbes,uv+vec2(0.,lobe.x/12.))*ww.x+
          libLookup(uLibProbes,uv+vec2(0.,lobe.y/12.))*ww.y+
          libLookup(uLibProbes,uv+vec2(0.,lobe.z/12.))*ww.z;
      #endif
    #endif
  }
  #endif
  float libPatch(vec2 p,vec2 center,vec2 scale) {
    vec2 q=(p-center)*scale;return exp2(-dot(q,q));
  }
  `, s = `
  #if defined( RE_IndirectDiffuse )
    vec3 lp=((vec4(geometryPosition,1.0)-viewMatrix[3])*viewMatrix).xyz;
    vec3 wn=normalize((vec4(geometryNormal,0.)*viewMatrix).xyz);
    vec2 p=lp.xz-uLibAnchor;
    vec2 plan=vec2(-p.y,p.x);
    vec3 ln=vec3(-wn.z,wn.y,wn.x);
    float day=1.-uLibPhase;
    // The campus terrain places this entire building above world zero. Use
    // local height for the ceiling; keep the reflected eye vector in world.
    float ly=lp.y-uLibDatum;
    float room=(1.-smoothstep(3.5,3.92,ly))*(1.-smoothstep(11.32,11.77,abs(plan.x)))*
               (1.-smoothstep(13.42,14.6,plan.y));
    // The east-facing portico sits in the morning shadow of its own cornice.
    float porch=smoothstep(10.,14.6,plan.y)*(.28+.72*max(0.,ln.z));
    vec3 lightOut=irradiance+vec3(1.17,1.08,.92)*porch*(.52+.48*day);
    #ifdef LIB_GLAZING
      float edge=pow(1.-abs(dot(normalize(cameraPosition-lp),wn)),3.);
      lightOut+=vec3(.73,.9,1.22)*(edge+.18);
    #endif
    if(room>.001){
      vec3 bounce=vec3(.2)*day+vec3(.027);
      #ifdef LIB_BAKED
        bounce=clamp(libIndirect(p,wn),vec3(.006),vec3(.76));
      #endif
      float cafe=smoothstep(3.92,4.77,plan.y);
      vec2 panel=vec2(3.224,4.005);
      vec2 dp=mod(plan-vec2(.043,2.81)+.5*panel,panel)-.5*panel;
      vec3 L=normalize(vec3(-dp.x,max(.23,3.32-ly),-dp.y));
      float spread=.68+.32*exp2(-dot(dp,dp)*.42);
      float diffuse=.32+.68*max(dot(L,ln),0.);
      float back=libPatch(plan,vec2(7.1,4.6),vec2(.32,.62));
      float bakery=libPatch(plan,vec2(-7.3,5.22),vec2(.29,.66));
      float niche=libPatch(plan,vec2(4.4,4.39),vec2(1.45,.81));
      float front=libPatch(plan,vec2(0.,13.6),vec2(.23,.39));
      float wall=smoothstep(6.67,11.5,abs(plan.x));
      vec3 tube=mix(vec3(1.73,1.86,1.91),vec3(1.77,1.55,1.32),cafe)*spread*diffuse;
      vec3 local=vec3(1.85,.99,.41)*(back+niche*.83)+vec3(1.55,1.11,.65)*bakery;
      vec3 fill=vec3(.54,.62,.7)*(wall*.88+front);
      // Directional bounce from the tall east opening is on room surfaces,
      // not a camera exposure trick, so turning back leaves the exterior alone.
      float entryBand=libPatch(plan,vec2(0.,12.1),vec2(.21,.255));
      float roomSide=smoothstep(7.2,11.2,plan.y)*(1.-smoothstep(13.12,13.62,plan.y));
      vec3 towardEast=normalize(vec3(-plan.x*.17,.65,1.));
      float receivesEast=.28+.72*max(0.,dot(ln,towardEast));
      vec3 entrySky=vec3(.21,.30,.39)*entryBand*roomSide*receivesEast*(.38+.62*day);
      float lampFall=libPatch(plan,vec2(-7.87,5.91),vec2(.35,1.37))*(1.-smoothstep(2.03,2.49,ly));
      vec3 cafeShade=vec3(.40,.22,.093)*lampFall*(.37+.63*max(ln.y,0.))*day;
      vec3 hall=irradiance*mix(.38,.5,day)+bounce*2.08+(tube+local)*day+fill+entrySky+cafeShade;
      irradiance=mix(lightOut,hall,room);
      #ifdef LIB_GLAZING
        float doorGlass=libPatch(plan,vec2(0.,13.5),vec2(.24,2.85));
        irradiance+=vec3(.16,.21,.27)*doorGlass*room*edge;
      #endif
      #ifdef LIB_FLOOR
        // Restrained analytic highlights of the rectangular ceiling luminaires.
        vec3 ray=reflect(normalize(lp-cameraPosition),wn);
        vec2 hp=plan+vec2(-ray.z,ray.x)*(3.32-ly)/max(.1,ray.y);
        vec2 duv=abs(mod(hp-vec2(.043,2.81)+panel*.5,panel)-panel*.5);
        float sheen=libPatch(duv,vec2(0.),vec2(1.32,2.65))*(1.-smoothstep(2.9,4.3,hp.y));
        float gate=1.-smoothstep(10.15,11.25,abs(hp.x));
        reflectedLight.directSpecular+=vec3(.118,.112,.104)*sheen*gate*day*room;
      #endif
    }else{
      irradiance=lightOut;
    }
  #endif
  `;
 for (const D of [...Object.values(A), w]) {
  if (!D.isMeshStandardMaterial) continue;
    const r = D.onBeforeCompile, o = D.customProgramCacheKey(), a = (D === w ? `#define LIB_FLOOR
` : "") + ([A.glass, A.clear].includes(D) ? `#define LIB_GLAZING
` : "") + (ww ? `#define LIB_BAKED
` : "") + (B ? `#define LIB_LITE
` : "");
  D.onBeforeCompile = function(c, C) {
   r.call(this, c, C); const Q = "#include <lights_fragment_maps>";
      c.fragmentShader.includes(Q) && (Object.assign(c.uniforms, i), c.fragmentShader = a + n + c.fragmentShader.replace(Q, s + `
` + Q));
  }, D.onBeforeRender = () => {
   i.uLibPhase.value = P.then.children[0]?.material?.opacity ?? 0, i.uLibDatum.value = getLibraryDatum();
  }, D.customProgramCacheKey = () => o + "|library-v4|" + a;
 }
}
export { installLibraryLighting, libraryBake, libraryFloor, libraryPaint, signageAtlas };
