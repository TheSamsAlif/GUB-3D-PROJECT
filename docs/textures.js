// Procedural CanvasTextures for Green University of Bangladesh (GUB) 3D campus.
// Zero external image dependencies; crisp, repeatable PBR maps generated instantly.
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
  // 1. Warm terracotta red brick + bump map (Building J & K)
  const [brickC, bx] = makeCanvas(512, 512);
  const [brickBC, bbx] = makeCanvas(512, 512);
  {
    const rng = mulberry32(101);
    bx.fillStyle = '#c8bfb5';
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
        const R = Math.round(166 + v * 36 + (rng() - 0.5) * 14);
        const G = Math.round(76 + v * 22 + (rng() - 0.5) * 10);
        const B = Math.round(56 + v * 16 + (rng() - 0.5) * 8);
        bx.fillStyle = `rgb(${R},${G},${B})`;
        bx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
        // subtle shading streak
        bx.fillStyle = `rgba(0,0,0,${(rng() * 0.1).toFixed(2)})`;
        bx.fillRect(x + 2, y + rh - 5, cw - 4, 3);
        const bv = Math.round(180 + v * 60);
        bbx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bbx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      }
    }
    // light dust/grain
    for (let i = 0; i < 1800; i++) {
      const a = rng() * 0.08;
      bx.fillStyle = rng() > 0.5 ? `rgba(255,245,235,${a})` : `rgba(40,18,12,${a})`;
      bx.fillRect(rng() * 512, rng() * 512, 3, 2);
    }
  }
  const brick = toTex(brickC, 1, 1, true, aniso);
  const brickBump = toTex(brickBC, 1, 1, false, aniso);

  // 2. Terracotta perforated jali screen (signature GUB brick wing detail)
  const [jaliC, jx] = makeCanvas(512, 512);
  {
    jx.fillStyle = '#241c1a'; // deep shadow behind lattice
    jx.fillRect(0, 0, 512, 512);
    const rng = mulberry32(202);
    const cols = 8, rows = 8;
    const cw = 512 / cols, rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw, y = r * rh;
        const t = rng();
        jx.fillStyle = `rgb(${Math.round(170 + t * 28)},${Math.round(80 + t * 18)},${Math.round(58 + t * 14)})`;
        // Outer terracotta frame around hole
        jx.fillRect(x, y, cw, 12);
        jx.fillRect(x, y + rh - 12, cw, 12);
        jx.fillRect(x, y, 12, rh);
        jx.fillRect(x + cw - 12, y, 12, rh);
        // Inner vertical lip for 3D depth look
        jx.fillStyle = 'rgba(255,215,195,0.22)';
        jx.fillRect(x + 12, y + rh - 16, cw - 24, 4);
        jx.fillStyle = 'rgba(0,0,0,0.35)';
        jx.fillRect(x + 12, y + 12, cw - 24, 5);
      }
    }
  }
  const jali = toTex(jaliC, 1, 1, true, aniso);

  // 3. Exposed board-formed architectural concrete (Main Building A)
  const [concC, cx] = makeCanvas(512, 512);
  const [concBC, cbx] = makeCanvas(512, 512);
  {
    const rng = mulberry32(303);
    cx.fillStyle = '#c5c7c2';
    cx.fillRect(0, 0, 512, 512);
    cbx.fillStyle = '#c0c0c0';
    cbx.fillRect(0, 0, 512, 512);
    // Horizontal formwork bands
    const panels = 4, ph = 512 / panels;
    for (let r = 0; r < panels; r++) {
      const shade = Math.round((rng() - 0.5) * 14);
      cx.fillStyle = `rgb(${195 + shade},${197 + shade},${191 + shade})`;
      cx.fillRect(0, r * ph, 512, ph);
      // vertical panel seam
      for (let x = 0; x < 512; x += 256) {
        cx.fillStyle = 'rgba(70,74,70,0.35)';
        cx.fillRect(x, 0, 2, 512);
        cbx.fillStyle = '#606060';
        cbx.fillRect(x, 0, 2, 512);
      }
      // horizontal seam
      cx.fillStyle = 'rgba(65,70,66,0.38)';
      cx.fillRect(0, r * ph, 512, 2);
      cbx.fillStyle = '#606060';
      cbx.fillRect(0, r * ph, 512, 2);
      // tie holes
      for (let x = 64; x < 512; x += 128) {
        cx.fillStyle = 'rgba(55,58,54,0.55)';
        cx.beginPath();
        cx.arc(x, r * ph + ph * 0.5, 3, 0, Math.PI * 2);
        cx.fill();
      }
    }
    // vertical rain weathering streaks
    for (let i = 0; i < 160; i++) {
      const x = rng() * 512, y = rng() * 512, h = 40 + rng() * 140;
      cx.fillStyle = rng() > 0.4 ? 'rgba(60,64,58,0.045)' : 'rgba(240,242,235,0.04)';
      cx.fillRect(x, y, 2 + rng() * 5, h);
    }
    // subtle speckle
    for (let i = 0; i < 2000; i++) {
      cx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(40,42,38,0.05)';
      cx.fillRect(rng() * 512, rng() * 512, 2, 2);
    }
  }
  const concrete = toTex(concC, 1, 1, true, aniso);
  const concreteBump = toTex(concBC, 1, 1, false, aniso);

  // 4. Striped lush campus lawn grass
  const [grassC, gx] = makeCanvas(512, 512);
  {
    const rng = mulberry32(404);
    gx.fillStyle = '#5e8c3d';
    gx.fillRect(0, 0, 512, 512);
    // subtle mowing stripes
    for (let i = 0; i < 4; i++) {
      gx.fillStyle = i % 2 === 0 ? 'rgba(255,255,200,0.055)' : 'rgba(15,40,10,0.055)';
      gx.fillRect(i * 128, 0, 128, 512);
    }
    // organic blades & clover patches
    for (let i = 0; i < 6000; i++) {
      const x = rng() * 512, y = rng() * 512;
      const g = rng();
      gx.fillStyle = g > 0.5 ? 'rgba(145,195,75,0.22)' : 'rgba(42,78,24,0.22)';
      gx.fillRect(x, y, 2 + rng() * 3, 2 + rng() * 4);
    }
  }
  const grass = toTex(grassC, 18, 18, true, aniso);

  // 5. Grey stone walkway pavers (Brick Wing courtyard)
  const [pavC, px] = makeCanvas(256, 256);
  {
    const rng = mulberry32(505);
    px.fillStyle = '#6f726f';
    px.fillRect(0, 0, 256, 256);
    const rows = 8, cols = 4, rh = 256 / rows, cw = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const v = Math.round(135 + (rng() - 0.5) * 28);
        px.fillStyle = `rgb(${v},${v + 2},${v})`;
        px.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
  }
  const pavers = toTex(pavC, 14, 14, true, aniso);

  // 6. Veined white marble (Grand Steps)
  const [marbC, mx] = makeCanvas(512, 256);
  {
    const rng = mulberry32(606);
    mx.fillStyle = '#e5e7e6';
    mx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 16; i++) {
      mx.strokeStyle = `rgba(145,152,155,${0.12 + rng() * 0.16})`;
      mx.lineWidth = 1 + rng() * 2.5;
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
    mx.fillStyle = 'rgba(120,126,130,0.22)';
    for (let x = 0; x < 512; x += 128) mx.fillRect(x, 0, 1.5, 256);
  }
  const marble = toTex(marbC, 4, 1, true, aniso);

  // 7. Road asphalt
  const [aspC, ax] = makeCanvas(256, 256);
  {
    const rng = mulberry32(707);
    ax.fillStyle = '#383b3e';
    ax.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4500; i++) {
      const v = Math.round(45 + rng() * 42);
      ax.fillStyle = `rgb(${v},${v},${v + 2})`;
      ax.fillRect(rng() * 256, rng() * 256, 2, 2);
    }
  }
  const asphalt = toTex(aspC, 12, 2, true, aniso);

  // 8. Hanging lush green vines card (Main building terrace)
  const [vineC, vx] = makeCanvas(256, 256);
  {
    const rng = mulberry32(808);
    vx.clearRect(0, 0, 256, 256);
    for (let strand = 0; strand < 34; strand++) {
      let x = 8 + rng() * 240;
      const len = 110 + rng() * 140;
      for (let y = 0; y < len; y += 8) {
        x += (rng() - 0.5) * 6;
        const g = Math.round(92 + rng() * 68);
        const r = Math.round(32 + rng() * 34);
        const b = Math.round(28 + rng() * 24);
        vx.fillStyle = `rgb(${r},${g},${b})`;
        vx.beginPath();
        vx.ellipse(x, y, 5 + rng() * 5, 8 + rng() * 6, (rng() - 0.5) * 0.6, 0, Math.PI * 2);
        vx.fill();
      }
    }
  }
  const vines = new T.CanvasTexture(vineC);
  vines.colorSpace = T.SRGBColorSpace;
  vines.anisotropy = aniso;

  // 9. Rooftop Signboard: "GREEN UNIVERSITY" (teal-green bg, crisp white bold text)
  function signTex(w, h, text, bg = '#0f8c73', fg = '#f2fbf8', fontSpec = '700 88px "Hanken Grotesk", Arial, sans-serif') {
    const [c, ctx] = makeCanvas(w, h);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // slight metallic bezel border
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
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

  const roofSignLong = signTex(1024, 160, 'GREEN UNIVERSITY', '#148f77', '#ffffff', '700 100px "Hanken Grotesk", Arial, sans-serif');
  const roofSignShort = signTex(512, 160, 'GUB', '#148f77', '#ffffff', '700 112px "Hanken Grotesk", Arial, sans-serif');
  const plaqueJ = signTex(256, 160, 'Building J', '#007a53', '#ffffff', '700 44px "Hanken Grotesk", Arial, sans-serif');
  const plaqueL = signTex(256, 160, 'Building L', '#007a53', '#ffffff', '700 44px "Hanken Grotesk", Arial, sans-serif');
  const plaqueG = signTex(256, 160, 'Building G', '#007a53', '#ffffff', '700 44px "Hanken Grotesk", Arial, sans-serif');
  const gateBanner = signTex(1024, 140, 'GREEN UNIVERSITY OF BANGLADESH', '#007a53', '#ffffff', '700 50px "Hanken Grotesk", Arial, sans-serif');

  // Authentic GUB Bus Side Livery Texture (vivid green rear, white front, 3 diagonal stripes)
  const [busC, busX] = makeCanvas(1024, 256);
  {
    busX.fillStyle = '#f2f5f2';
    busX.fillRect(0, 0, 1024, 256);
    // Vivid green rear/body section angled forward
    busX.fillStyle = '#0c8b43';
    busX.beginPath();
    busX.moveTo(0, 0);
    busX.lineTo(680, 0);
    busX.lineTo(580, 256);
    busX.lineTo(0, 256);
    busX.closePath();
    busX.fill();
    // 3 diagonal green racing stripes on white cab transition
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
    // Dark tinted panoramic upper window strip
    busX.fillStyle = '#152224';
    busX.fillRect(28, 20, 956, 100);
    // Subtle vertical mullions
    busX.fillStyle = '#2c3d3f';
    for (let x = 140; x < 960; x += 130) busX.fillRect(x, 20, 5, 100);
    // White "Green University" logo text on green side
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

  // Red brick with crisp white mortar (Shaheed Minar base)
  const [smC, smx] = makeCanvas(256, 128);
  {
    smx.fillStyle = '#e6e8e6';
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

  // Building floor map board texture (mounted on brick wing entryways)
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

  // 10. Large White Side Billboard with Green Leaf/Book Emblem + "Green University" (Photo #10)
  const [logoC, lx] = makeCanvas(1024, 420);
  {
    lx.fillStyle = '#f2f5f3';
    lx.fillRect(0, 0, 1024, 420);
    // Green shield / book-leaf emblem on the left
    lx.fillStyle = '#0f8c66';
    for (let i = 0; i < 4; i++) {
      const y = 110 + i * 48;
      lx.beginPath();
      lx.moveTo(205, y);
      lx.quadraticCurveTo(155, y - 16, 118, y - 10);
      lx.lineTo(118, y + 14);
      lx.quadraticCurveTo(155, y + 8, 205, y + 24);
      lx.closePath();
      lx.fill();

      lx.beginPath();
      lx.moveTo(215, y);
      lx.quadraticCurveTo(265, y - 16, 302, y - 10);
      lx.lineTo(302, y + 14);
      lx.quadraticCurveTo(265, y + 8, 215, y + 24);
      lx.closePath();
      lx.fill();
    }
    lx.fillRect(208, 108, 4, 224);
    // Bold text on the right
    lx.fillStyle = '#0a7a56';
    lx.font = '700 116px "Hanken Grotesk", Georgia, serif';
    lx.textAlign = 'left';
    lx.textBaseline = 'middle';
    lx.fillText('Green', 345, 168);
    lx.font = '600 94px "Hanken Grotesk", Georgia, serif';
    lx.fillText('University', 345, 272);
  }
  const sideBillboard = new T.CanvasTexture(logoC);
  sideBillboard.colorSpace = T.SRGBColorSpace;
  sideBillboard.anisotropy = aniso;

  // 11. Radial glow sprite texture (night halos & ground light pools)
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

  // 12. Soft tree shadow blob
  const [blobC, blx] = makeCanvas(64, 64);
  {
    const gr = blx.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, 'rgba(0,0,0,0.58)');
    gr.addColorStop(0.55, 'rgba(0,0,0,0.32)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    blx.fillStyle = gr;
    blx.fillRect(0, 0, 64, 64);
  }
  const shadowBlob = new T.CanvasTexture(blobC);

  return {
    brick, brickBump, jali, concrete, concreteBump,
    grass, pavers, marble, asphalt, vines,
    roofSignLong, roofSignShort, plaqueJ, plaqueL, plaqueG, gateBanner,
    sideBillboard, busSide, redBrickWhiteMortar, wallMap, bdFlag, glow, shadowBlob,
  };
}
