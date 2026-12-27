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
function unpackBake(b64,len){
 const s=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),p=new Uint8Array(len),out=new Uint8Array(len),n=len>>2;
 for(let i=0,o=0;i<s.length;){
  const t=s[i++];
  if(t<128){p.set(s.subarray(i,i+t+1),o);i+=t+1;o+=t+1;}
  else if(t<192){p.fill(s[i++],o,o+t-125);o+=t-125;}
  else{const l=t-189,d=s[i++]|(s[i++]<<8);for(let k=0;k<l;k++)p[o+k]=p[o-d+k];o+=l;}
 }
 for(let c=0,q=0;c<4;c++){let prev=0;for(let i=0;i<n;i++){prev=(prev+p[q++])&255;out[i*4+c]=prev;}}
 return out;
}
const toB64=u=>{let s="";for(let i=0;i<u.length;i+=4096)s+=String.fromCharCode(...u.subarray(i,i+4096));return btoa(s);};
const _f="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",_p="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";
let _fb,_pb;
const libraryBake={
 sw:40,sh:29,nw:11,nh:8,scale:2.4958973,
 get floor(){return toB64(_fb||(_fb=unpackBake(_f,9280)));},
 get probe(){return toB64(_pb||(_pb=unpackBake(_p,4224)));}
};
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
