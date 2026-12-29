// Procedural high-detail CanvasTextures for Green University of Bangladesh (GUB) 3D.
// Inspired by UIU-3D's procedural texture synthesis (leaf atlas, warm concrete, brick, jali, organic grass).
import * as T from 'three';

function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTex(c, repeatX = 1, repeatY = 1, isSRGB = true, aniso = 8) {
  const tex = new T.CanvasTexture(c);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isSRGB) tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = aniso;
  tex.needsUpdate = true;
  return tex;
}

export function createTextures(aniso = 8) {
  // 1. UIU-3D style 1024x1024 Leaf Atlas (4 quadrants):
  //    [TL] Lush tree crown cluster    [TR] Hanging creeper vines
  //    [BL] Feathered palm frond       [BR] Colorful garden flower beds
  const [leafC, lx] = makeCanvas(1024, 1024);
  {
    const rng = mulberry32(5501);
    const drawLeaf = (x, y, a, L, w, col) => {
      lx.save();
      lx.translate(x, y);
      lx.rotate(a);
      lx.fillStyle = col;
      lx.beginPath();
      lx.moveTo(0, 0);
      lx.quadraticCurveTo(L * 0.32, w, L * 0.72, w * 0.65);
      lx.lineTo(L, 0);
      lx.lineTo(L * 0.72, -w * 0.65);
      lx.quadraticCurveTo(L * 0.32, -w, 0, 0);
      lx.fill();
      lx.restore();
    };
    const green = (k, warm = 0) => {
      const r = Math.min(255, Math.max(0, Math.round((68 + 52 * warm) * k)));
      const g = Math.min(255, Math.max(0, Math.round(112 * k)));
      const b = Math.min(255, Math.max(0, Math.round(38 * k)));
      return `rgb(${r},${g},${b})`;
    };

    // Transparent canvas
    lx.clearRect(0, 0, 1024, 1024);

    // [Top-Left 0..512, 0..512] Tree Crown Leaf Cluster (brighter leaves on top)
    for (let i = 0; i < 1200; i++) {
      const t = i / 1200;
      const a = rng() * Math.PI * 2;
      const q = Math.pow(rng(), 0.56);
      const rad = 224 * q * (0.82 + 0.18 * Math.sin(a * 5 + 1));
      const x = 256 + Math.cos(a) * rad;
      const y = 256 + Math.sin(a) * rad * 0.92;
      drawLeaf(x, y, rng() * Math.PI * 2, 22 + rng() * 20, 5.5 + rng() * 4.5, green(0.50 + 0.66 * t + (rng() - 0.5) * 0.16, rng() * 0.55));
    }

    // [Top-Right 512..1024, 0..512] Hanging Creeper Vines (strands spilling down)
    for (let s = 0; s < 38; s++) {
      let x = 524 + s * 13 + (rng() - 0.5) * 6;
      const len = 180 + rng() * 310;
      const dx = (rng() - 0.5) * 0.08;
      for (let y = 0; y < len; y += 8.5) {
        drawLeaf(
          x + dx * y + (rng() - 0.5) * 5,
          y,
          0.35 + rng() * 2.4,
          14 + rng() * 14,
          4.5 + rng() * 3.5,
          green(0.55 + rng() * 0.62, 0.35),
        );
      }
    }

    // [Bottom-Left 0..512, 512..1024] Feathered Royal Palm Frond
    for (let y = 532; y < 1010; y += 6.5) {
      const t = (y - 532) / 478;
      const len = 212 * Math.sin(Math.PI * Math.min(1, t * 0.88 + 0.10)) + 12;
      for (const sgn of [-1, 1]) {
        drawLeaf(
          256,
          y,
          Math.PI / 2 - sgn * (1.12 - 0.36 * t),
          len,
          5.8,
          green(0.66 + 0.44 * rng(), 0.28),
        );
      }
    }
    lx.strokeStyle = 'rgb(112,126,56)';
    lx.lineWidth = 7;
    lx.beginPath();
    lx.moveTo(256, 520);
    lx.lineTo(256, 1016);
    lx.stroke();

    // [Bottom-Right 512..1024, 512..1024] Flower bed quadrants (pink, marigold, violet, white)
    const flowerPalette = [[226, 48, 128], [248, 152, 26], [148, 66, 198], [244, 240, 228]];
    flowerPalette.forEach(([R, G, B], j) => {
      const cx = 640 + (j % 2) * 256;
      const cy = 640 + Math.floor(j / 2) * 256;
      for (let i = 0; i < 420; i++) {
        const a = rng() * Math.PI * 2;
        const q = Math.pow(rng(), 0.55) * 112;
        const x = cx + Math.cos(a) * q;
        const y = cy + Math.sin(a) * q;
        if (i < 175) {
          drawLeaf(x, y, rng() * Math.PI * 2, 24, 5.5, green(0.55 + 0.45 * rng(), 0.2));
        } else {
          const k = 0.8 + rng() * 0.28;
          lx.fillStyle = `rgb(${Math.min(255, Math.round(R * k))},${Math.min(255, Math.round(G * k))},${Math.min(255, Math.round(B * k))})`;
          lx.beginPath();
          lx.arc(x, y, 7.5 + rng() * 4.5, 0, Math.PI * 2);
          lx.fill();
        }
      }
    });
  }
  const leafAtlas = new T.CanvasTexture(leafC);
  leafAtlas.colorSpace = T.SRGBColorSpace;
  leafAtlas.anisotropy = aniso;

  // Helper to slice a sub-region of leafAtlas for direct material maps
  function subLeaf(rx, ry, rw, rh) {
    const t = leafAtlas.clone();
    t.offset.set(rx, ry);
    t.repeat.set(rw, rh);
    t.needsUpdate = true;
    return t;
  }
  const texCrown = subLeaf(0.005, 0.505, 0.49, 0.49);
  const texCreeper = subLeaf(0.505, 0.505, 0.49, 0.49);
  const texPalmFrond = subLeaf(0.01, 0.01, 0.48, 0.48);
  const texFlowers = subLeaf(0.51, 0.01, 0.48, 0.48);

  // 2. Warm weathered architectural red brick + bump (UIU-3D / GUB Building J, L, G)
  const [brickC, bx] = makeCanvas(512, 512);
  const [brickBC, bbx] = makeCanvas(512, 512);
  {
    const rng = mulberry32(101);
    bx.fillStyle = '#9e8474';
    bx.fillRect(0, 0, 512, 512);
    bbx.fillStyle = '#404040';
    bbx.fillRect(0, 0, 512, 512);
    const rows = 24, cols = 8;
    const rh = 512 / rows, cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * rh;
        const v = rng();
        const stud = (r % 4 === 1) && ((c + Math.floor(r / 4)) % 2 === 0);
        const boost = stud ? 1.12 : 1.0;
        const R = Math.min(255, Math.round((152 + v * 36) * boost));
        const G = Math.min(255, Math.round((70 + v * 22) * boost));
        const B = Math.min(255, Math.round((50 + v * 15) * boost));
        bx.fillStyle = `rgb(${R},${G},${B})`;
        bx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        bx.fillStyle = 'rgba(0,0,0,0.12)';
        bx.fillRect(x + 2, y + rh - 5, cw - 4, 3);
        const bv = Math.round(175 + v * 65);
        bbx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bbx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      }
    }
    for (let i = 0; i < 2400; i++) {
      const a = rng() * 0.08;
      bx.fillStyle = rng() > 0.5 ? `rgba(255,240,225,${a})` : `rgba(38,16,10,${a})`;
      bx.fillRect(rng() * 512, rng() * 512, 3, 2);
    }
  }
  const brick = toTex(brickC, 1, 1, true, aniso);
  const brickBump = toTex(brickBC, 1, 1, false, aniso);

  // 3. Terracotta perforated jali screen (deep recessed dark lattice)
  const [jaliC, jx] = makeCanvas(512, 512);
  {
    jx.fillStyle = '#1c1513';
    jx.fillRect(0, 0, 512, 512);
    const rng = mulberry32(202);
    const cols = 8, rows = 8;
    const cw = 512 / cols, rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw, y = r * rh;
        const t = rng();
        jx.fillStyle = `rgb(${Math.round(160 + t * 28)},${Math.round(74 + t * 18)},${Math.round(52 + t * 14)})`;
        jx.fillRect(x, y, cw, 13);
        jx.fillRect(x, y + rh - 13, cw, 13);
        jx.fillRect(x, y, 13, rh);
        jx.fillRect(x + cw - 13, y, 13, rh);
        jx.fillStyle = 'rgba(255,215,190,0.20)';
        jx.fillRect(x + 13, y + rh - 17, cw - 26, 4);
        jx.fillStyle = 'rgba(0,0,0,0.42)';
        jx.fillRect(x + 13, y + 13, cw - 26, 6);
      }
    }
  }
  const jali = toTex(jaliC, 1, 1, true, aniso);

  // 4. Warm board-formed architectural concrete (UIU-3D tone #d6cfc3!)
  const [concC, cx] = makeCanvas(512, 512);
  const [concBC, cbx] = makeCanvas(512, 512);
  {
    const rng = mulberry32(303);
    cx.fillStyle = '#cfc9be';
    cx.fillRect(0, 0, 512, 512);
    cbx.fillStyle = '#c4c4c4';
    cbx.fillRect(0, 0, 512, 512);
    const panels = 4, ph = 512 / panels;
    for (let r = 0; r < panels; r++) {
      const sh = Math.round((rng() - 0.5) * 16);
      cx.fillStyle = `rgb(${205 + sh},${200 + sh},${188 + sh})`;
      cx.fillRect(0, r * ph, 512, ph);
      for (let x = 0; x < 512; x += 256) {
        cx.fillStyle = 'rgba(65,62,56,0.34)';
        cx.fillRect(x, 0, 2, 512);
        cbx.fillStyle = '#5a5a5a';
        cbx.fillRect(x, 0, 2, 512);
      }
      cx.fillStyle = 'rgba(60,58,52,0.38)';
      cx.fillRect(0, r * ph, 512, 2);
      cbx.fillStyle = '#5a5a5a';
      cbx.fillRect(0, r * ph, 512, 2);
      for (let x = 64; x < 512; x += 128) {
        cx.fillStyle = 'rgba(48,46,42,0.52)';
        cx.beginPath();
        cx.arc(x, r * ph + ph * 0.5, 3, 0, Math.PI * 2);
        cx.fill();
      }
    }
    for (let i = 0; i < 220; i++) {
      cx.fillStyle = rng() > 0.42 ? 'rgba(60,55,48,0.048)' : 'rgba(248,244,234,0.042)';
      cx.fillRect(rng() * 512, rng() * 512, 2 + rng() * 6, 45 + rng() * 140);
    }
    for (let i = 0; i < 2600; i++) {
      cx.fillStyle = rng() > 0.5 ? 'rgba(255,250,240,0.045)' : 'rgba(40,36,30,0.05)';
      cx.fillRect(rng() * 512, rng() * 512, 2, 2);
    }
  }
  const concrete = toTex(concC, 1, 1, true, aniso);
  const concreteBump = toTex(concBC, 1, 1, false, aniso);

  // 5. Realistic Dhaka organic lawn grass (UIU-3D earthy olive-green, not neon!)
  const [grassC, gx] = makeCanvas(512, 512);
  {
    const rng = mulberry32(404);
    gx.fillStyle = '#5e7e34';
    gx.fillRect(0, 0, 512, 512);
    // Soft organic light patches
    for (let i = 0; i < 48; i++) {
      const x = rng() * 512, y = rng() * 512, rad = 36 + rng() * 90;
      const gr = gx.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, rng() > 0.5 ? 'rgba(130,158,64,0.16)' : 'rgba(48,74,24,0.16)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      gx.fillStyle = gr;
      gx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // Fine subtle mowing stripes
    for (let i = 0; i < 4; i++) {
      gx.fillStyle = i % 2 === 0 ? 'rgba(245,255,190,0.032)' : 'rgba(18,36,8,0.032)';
      gx.fillRect(i * 128, 0, 128, 512);
    }
    // Grass blade speckle
    for (let i = 0; i < 9500; i++) {
      const x = rng() * 512, y = rng() * 512;
      gx.fillStyle = rng() > 0.45 ? 'rgba(148,176,72,0.22)' : 'rgba(38,62,18,0.24)';
      gx.fillRect(x, y, 1.5 + rng() * 2, 2 + rng() * 3.5);
    }
  }
  const grass = toTex(grassC, 20, 20, true, aniso);

  // 6. Warm grey-stone interlocking pavers (UIU-3D courtyard feel)
  const [pavC, px] = makeCanvas(256, 256);
  {
    const rng = mulberry32(505);
    px.fillStyle = '#7c766d';
    px.fillRect(0, 0, 256, 256);
    const rows = 8, cols = 4, rh = 256 / rows, cw = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const v = Math.round(156 + (rng() - 0.5) * 30);
        px.fillStyle = `rgb(${v},${v - 5},${v - 13})`;
        px.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
  }
  const pavers = toTex(pavC, 16, 16, true, aniso);

  // 7. Veined white marble
  const [marbC, mx] = makeCanvas(512, 256);
  {
    const rng = mulberry32(606);
    mx.fillStyle = '#e5e3dd';
    mx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 16; i++) {
      mx.strokeStyle = `rgba(138,140,142,${0.12 + rng() * 0.14})`;
      mx.lineWidth = 1 + rng() * 2;
      mx.beginPath();
      let x = rng() * 512, y = rng() * 256;
      mx.moveTo(x, y);
      for (let s = 0; s < 6; s++) {
        x += (rng() - 0.3) * 90;
        y += (rng() - 0.5) * 45;
        mx.lineTo(x, y);
      }
      mx.stroke();
    }
    mx.fillStyle = 'rgba(115,118,120,0.22)';
    for (let x = 0; x < 512; x += 128) mx.fillRect(x, 0, 1.5, 256);
  }
  const marble = toTex(marbC, 4, 1, true, aniso);

  // 8. Asphalt
  const [aspC, ax] = makeCanvas(256, 256);
  {
    const rng = mulberry32(707);
    ax.fillStyle = '#4e4d4b';
    ax.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5000; i++) {
      const v = Math.round(58 + rng() * 42);
      ax.fillStyle = `rgb(${v},${v - 1},${v - 2})`;
      ax.fillRect(rng() * 256, rng() * 256, 2, 2);
    }
  }
  const asphalt = toTex(aspC, 12, 2, true, aniso);

  // 9. Sandy bus yard soil texture (natural warm earth variation)
  const [soilC, sx] = makeCanvas(512, 512);
  {
    const rng = mulberry32(909);
    sx.fillStyle = '#a88966';
    sx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40; i++) {
      const x = rng() * 512, y = rng() * 512, rad = 40 + rng() * 90;
      const gr = sx.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, rng() > 0.5 ? 'rgba(195,165,126,0.22)' : 'rgba(112,84,56,0.22)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      sx.fillStyle = gr;
      sx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 4500; i++) {
      sx.fillStyle = rng() > 0.5 ? 'rgba(218,195,162,0.18)' : 'rgba(84,62,40,0.2)';
      sx.fillRect(rng() * 512, rng() * 512, 2.5, 2.5);
    }
  }
  const soil = toTex(soilC, 4, 3, true, aniso);

  // 10. Crisp signs
  function signTex(w, h, text, bg = '#118a72', fg = '#f8fffc', fontSpec = '700 88px "Hanken Grotesk", Arial, sans-serif') {
    const [c, ctx] = makeCanvas(w, h);
    const gr = ctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, bg);
    gr.addColorStop(1, '#0c6e5b');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    ctx.lineWidth = Math.max(4, h * 0.04);
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = fg;
    ctx.font = fontSpec;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 2);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  }

  const roofSignLong = signTex(1024, 160, 'GREEN UNIVERSITY', '#14947a', '#ffffff', '700 98px "Hanken Grotesk", Arial, sans-serif');
  const roofSignShort = signTex(512, 160, 'GUB', '#14947a', '#ffffff', '700 112px "Hanken Grotesk", Arial, sans-serif');
  const plaqueJ = signTex(256, 160, 'Building J', '#007a53', '#ffffff', '700 44px "Hanken Grotesk", Arial, sans-serif');
  const plaqueL = signTex(256, 160, 'Building L', '#007a53', '#ffffff', '700 44px "Hanken Grotesk", Arial, sans-serif');
  const plaqueG = signTex(256, 160, 'Building G', '#007a53', '#ffffff', '700 44px "Hanken Grotesk", Arial, sans-serif');
  const plaqueLib = signTex(384, 160, 'Central Library', '#007a53', '#ffffff', '700 44px "Hanken Grotesk", Arial, sans-serif');
  const plaqueCafe = signTex(320, 160, 'Cafeteria', '#007a53', '#ffffff', '700 48px "Hanken Grotesk", Arial, sans-serif');
  const gateBanner = signTex(1024, 140, 'GREEN UNIVERSITY OF BANGLADESH', '#007a53', '#ffffff', '700 48px "Hanken Grotesk", Arial, sans-serif');

  // Authentic GUB Bus Side Livery Texture
  const [busC, busX] = makeCanvas(1024, 256);
  {
    busX.fillStyle = '#f2f5f2';
    busX.fillRect(0, 0, 1024, 256);
    busX.fillStyle = '#0c8b43';
    busX.beginPath();
    busX.moveTo(0, 0);
    busX.lineTo(680, 0);
    busX.lineTo(580, 256);
    busX.lineTo(0, 256);
    busX.closePath();
    busX.fill();
    for (let i = 0; i < 3; i++) {
      const off = 22 + i * 32;
      busX.fillStyle = '#0c8b43';
      busX.beginPath();
      busX.moveTo(680 + off, 0);
      busX.lineTo(680 + off + 16, 0);
      busX.lineTo(580 + off + 16, 256);
      busX.lineTo(580 + off, 256);
      busX.closePath();
      busX.fill();
    }
    busX.fillStyle = '#142022';
    busX.fillRect(28, 22, 956, 98);
    busX.fillStyle = '#2f4042';
    for (let x = 140; x < 960; x += 130) busX.fillRect(x, 22, 5, 98);
    busX.fillStyle = '#ffffff';
    busX.font = '700 44px "Hanken Grotesk", Georgia, serif';
    busX.textAlign = 'left';
    busX.fillText('Green', 420, 174);
    busX.font = '600 30px "Hanken Grotesk", Georgia, serif';
    busX.fillText('University', 420, 210);
  }
  const busSide = new T.CanvasTexture(busC);
  busSide.colorSpace = T.SRGBColorSpace;
  busSide.anisotropy = aniso;

  // Bus front windshield banner
  const [bfC, bfX] = makeCanvas(256, 256);
  {
    bfX.fillStyle = '#0c8b43';
    bfX.fillRect(0, 0, 256, 256);
    bfX.fillStyle = '#f2f5f2';
    bfX.fillRect(0, 0, 256, 36);
    bfX.fillStyle = '#121c1e';
    bfX.fillRect(14, 48, 228, 120);
    bfX.fillStyle = '#0d8a45';
    bfX.fillRect(14, 42, 228, 26);
    bfX.fillStyle = '#ffffff';
    bfX.font = '700 18px "Hanken Grotesk", Arial, sans-serif';
    bfX.textAlign = 'center';
    bfX.fillText('GREEN UNIVERSITY', 128, 60);
    // headlights
    bfX.fillStyle = '#fff5d8';
    bfX.fillRect(20, 200, 44, 18);
    bfX.fillRect(192, 200, 44, 18);
  }
  const busFront = new T.CanvasTexture(bfC);
  busFront.colorSpace = T.SRGBColorSpace;
  busFront.anisotropy = aniso;

  // Bus rear panel texture (dark window, GREEN UNIVERSITY, vents, taillights)
  const [brC, brX] = makeCanvas(256, 256);
  {
    brX.fillStyle = '#0c8b43';
    brX.fillRect(0, 0, 256, 256);
    brX.fillStyle = '#f2f5f2';
    brX.fillRect(0, 0, 256, 24);
    brX.fillStyle = '#152224';
    brX.fillRect(22, 34, 212, 82);
    brX.fillStyle = '#ffffff';
    brX.font = '700 20px "Hanken Grotesk", Arial, sans-serif';
    brX.textAlign = 'center';
    brX.fillText('GREEN UNIVERSITY', 128, 146);
    brX.fillStyle = '#096632';
    for (let y = 166; y <= 200; y += 8) brX.fillRect(62, y, 132, 4);
    // taillights
    brX.fillStyle = '#d92820';
    brX.fillRect(16, 184, 30, 34);
    brX.fillRect(210, 184, 30, 34);
  }
  const busRear = new T.CanvasTexture(brC);
  busRear.colorSpace = T.SRGBColorSpace;
  busRear.anisotropy = aniso;

  // Bus Terminal sign texture
  const busTerminalSign = signTex(768, 128, 'GUB TRANSPORT TERMINAL', '#0c7c54', '#ffffff', '700 44px "Hanken Grotesk", Arial, sans-serif');

  // Red brick with crisp white mortar (Shaheed Minar base)
  const [smC, smx] = makeCanvas(256, 128);
  {
    smx.fillStyle = '#e8e6e0';
    smx.fillRect(0, 0, 256, 128);
    const rows = 6, cols = 6, rh = 128 / rows, cw = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        smx.fillStyle = '#b43e2d';
        smx.fillRect(c * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
      }
    }
  }
  const redBrickWhiteMortar = toTex(smC, 4, 1, true, aniso);

  // Building floor map board texture
  const [mapC, mapX] = makeCanvas(256, 180);
  {
    mapX.fillStyle = '#f2f2ee';
    mapX.fillRect(0, 0, 256, 180);
    mapX.fillStyle = '#007a53';
    mapX.fillRect(0, 0, 256, 36);
    mapX.fillStyle = '#ffffff';
    mapX.font = '700 20px "Hanken Grotesk", Arial, sans-serif';
    mapX.fillText('CAMPUS MAP', 14, 24);
    mapX.strokeStyle = '#6d6e6a';
    mapX.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      mapX.fillStyle = i === 2 ? '#cbe6d8' : '#e2e2da';
      mapX.fillRect(18 + i * 36, 56 + (i % 2) * 14, 28, 70);
      mapX.strokeRect(18 + i * 36, 56 + (i % 2) * 14, 28, 70);
    }
  }
  const wallMap = new T.CanvasTexture(mapC);
  wallMap.colorSpace = T.SRGBColorSpace;
  wallMap.anisotropy = aniso;

  // Bangladesh National Flag
  const [flC, flX] = makeCanvas(256, 154);
  {
    flX.fillStyle = '#006a4e';
    flX.fillRect(0, 0, 256, 154);
    flX.fillStyle = '#f42a41';
    flX.beginPath();
    flX.arc(114, 77, 48, 0, Math.PI * 2);
    flX.fill();
  }
  const bdFlag = new T.CanvasTexture(flC);
  bdFlag.colorSpace = T.SRGBColorSpace;
  bdFlag.anisotropy = aniso;

  // Large White Side Billboard with Green Leaf/Book Emblem + "Green University"
  const [logoC, lgx] = makeCanvas(1024, 420);
  {
    lgx.fillStyle = '#f2f3ef';
    lgx.fillRect(0, 0, 1024, 420);
    lgx.fillStyle = '#0f8c66';
    for (let i = 0; i < 4; i++) {
      const y = 110 + i * 48;
      lgx.beginPath();
      lgx.moveTo(205, y);
      lgx.quadraticCurveTo(155, y - 16, 118, y - 10);
      lgx.lineTo(118, y + 14);
      lgx.quadraticCurveTo(155, y + 8, 205, y + 24);
      lgx.closePath();
      lgx.fill();
      lgx.beginPath();
      lgx.moveTo(215, y);
      lgx.quadraticCurveTo(265, y - 16, 302, y - 10);
      lgx.lineTo(302, y + 14);
      lgx.quadraticCurveTo(265, y + 8, 215, y + 24);
      lgx.closePath();
      lgx.fill();
    }
    lgx.fillRect(208, 108, 4, 224);
    lgx.fillStyle = '#0a7a56';
    lgx.font = '700 116px "Hanken Grotesk", Georgia, serif';
    lgx.textAlign = 'left';
    lgx.textBaseline = 'middle';
    lgx.fillText('Green', 345, 168);
    lgx.font = '600 94px "Hanken Grotesk", Georgia, serif';
    lgx.fillText('University', 345, 272);
  }
  const sideBillboard = new T.CanvasTexture(logoC);
  sideBillboard.colorSpace = T.SRGBColorSpace;
  sideBillboard.anisotropy = aniso;

  // Radial glow sprite texture
  const [glowC, glx] = makeCanvas(128, 128);
  {
    const gr = glx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.25, 'rgba(255,255,255,0.45)');
    gr.addColorStop(0.6, 'rgba(255,255,255,0.10)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    glx.fillStyle = gr;
    glx.fillRect(0, 0, 128, 128);
  }
  const glow = new T.CanvasTexture(glowC);

  // Soft tree shadow blob
  const [blobC, blx] = makeCanvas(64, 64);
  {
    const gr = blx.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, 'rgba(0,0,0,0.62)');
    gr.addColorStop(0.55, 'rgba(0,0,0,0.34)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    blx.fillStyle = gr;
    blx.fillRect(0, 0, 64, 64);
  }
  const shadowBlob = new T.CanvasTexture(blobC);

  return {
    leafAtlas, texCrown, texCreeper, texPalmFrond, texFlowers,
    brick, brickBump, jali, concrete, concreteBump,
    grass, pavers, marble, asphalt, soil,
    roofSignLong, roofSignShort, plaqueJ, plaqueL, plaqueG, plaqueLib, plaqueCafe, gateBanner,
    sideBillboard, busSide, busFront, busRear, busTerminalSign, redBrickWhiteMortar, wallMap, bdFlag,
    glow, shadowBlob,
  };
}
