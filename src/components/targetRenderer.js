// Procedural 2.5D Cartoon/Sci-Fi Target Renderer for SMASH LAB // 01

export function drawAccessoryPropellerBeanie(ctx, time, wobble) {
  ctx.save();
  ctx.translate(0, -142);
  ctx.rotate(wobble * 0.14);

  // Dome cap panels
  ctx.beginPath();
  ctx.arc(0, 8, 34, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#FF4D00';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#070709';
  ctx.stroke();

  // Lime center panel
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.quadraticCurveTo(-15, -8, -14, 8);
  ctx.lineTo(14, 8);
  ctx.quadraticCurveTo(15, -8, 0, -26);
  ctx.closePath();
  ctx.fillStyle = '#CCFF00';
  ctx.fill();

  // Cyan rim band
  ctx.fillStyle = '#00F0FF';
  ctx.fillRect(-35, 4, 70, 7);

  // Mast
  ctx.fillStyle = '#F4F4F6';
  ctx.fillRect(-3, -38, 6, 14);

  // Spinning propeller blades
  const spin = Math.cos(time * 18);
  ctx.save();
  ctx.translate(0, -39);
  ctx.scale(Math.max(0.18, Math.abs(spin)), 1);
  ctx.fillStyle = '#CCFF00';
  ctx.beginPath();
  ctx.roundRect(-34, -4, 68, 8, 4);
  ctx.fill();
  ctx.strokeStyle = '#070709';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Top cap nut
  ctx.beginPath();
  ctx.arc(0, -39, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#FF4D00';
  ctx.fill();
  ctx.restore();
}

export function drawAccessoryTinFoil(ctx, wobble) {
  ctx.save();
  ctx.translate(0, -138);
  ctx.rotate(wobble * 0.1);

  const grad = ctx.createLinearGradient(-40, -50, 40, 10);
  grad.addColorStop(0, '#F4F4F6');
  grad.addColorStop(0.35, '#9DA3B0');
  grad.addColorStop(0.7, '#E2E6EE');
  grad.addColorStop(1, '#6C7280');

  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.lineTo(-14, -44);
  ctx.lineTo(-44, 14);
  ctx.lineTo(-18, 8);
  ctx.lineTo(0, 15);
  ctx.lineTo(22, 8);
  ctx.lineTo(44, 14);
  ctx.lineTo(14, -44);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#070709';
  ctx.stroke();

  // Crinkle highlights & coil tip
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6, -42);
  ctx.lineTo(-16, 4);
  ctx.moveTo(5, -46);
  ctx.lineTo(14, 5);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.quadraticCurveTo(10, -82, 2, -92);
  ctx.strokeStyle = '#00F0FF';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(2, -92, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#00F0FF';
  ctx.fill();
  ctx.restore();
}

export function drawAccessoryCrown(ctx, wobble) {
  ctx.save();
  ctx.translate(0, -142);
  ctx.rotate(wobble * 0.12);

  const grad = ctx.createLinearGradient(-38, -45, 38, 12);
  grad.addColorStop(0, '#FFE600');
  grad.addColorStop(0.5, '#CCFF00');
  grad.addColorStop(1, '#FF8800');

  ctx.beginPath();
  ctx.moveTo(-38, 10);
  ctx.lineTo(-44, -34);
  ctx.lineTo(-18, -14);
  ctx.lineTo(0, -48);
  ctx.lineTo(18, -14);
  ctx.lineTo(44, -34);
  ctx.lineTo(38, 10);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#070709';
  ctx.stroke();

  // Neon gems
  const gems = [
    { x: -24, y: -6, c: '#FF4D00' },
    { x: 0, y: -10, c: '#00F0FF' },
    { x: 24, y: -6, c: '#FF00AA' },
  ];
  gems.forEach((g) => {
    ctx.beginPath();
    ctx.arc(g.x, g.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = g.c;
    ctx.fill();
    ctx.strokeStyle = '#070709';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });
  ctx.restore();
}

export function drawEyewear(ctx, eyewear, expression, wobble, time) {
  ctx.save();
  ctx.translate(0, -82);

  if (eyewear === 'sunglasses') {
    // Pixel Thug Sunglasses
    ctx.fillStyle = '#070709';
    ctx.fillRect(-46, -12, 92, 8);
    ctx.fillRect(-40, -6, 36, 18);
    ctx.fillRect(4, -6, 36, 18);
    ctx.fillRect(-34, 12, 24, 5);
    ctx.fillRect(10, 12, 24, 5);

    // Pixel white glare blocks
    ctx.fillStyle = '#F4F4F6';
    ctx.fillRect(-35, -3, 6, 6);
    ctx.fillRect(-28, 3, 6, 6);
    ctx.fillRect(9, -3, 6, 6);
    ctx.fillRect(16, 3, 6, 6);
    ctx.restore();
    return;
  }

  if (eyewear === 'googly') {
    // Giant Googly Eyes whose pupils rattle dynamically with wobble/impact
    const jitterX = Math.sin(time * 22 + wobble * 3) * Math.min(8, 2 + Math.abs(wobble) * 14);
    const jitterY = Math.cos(time * 17 - wobble * 2) * Math.min(7, 2 + Math.abs(wobble) * 12);

    [-22, 22].forEach((ex, i) => {
      const r = i === 0 ? 20 : 23; // mismatched goofy scale!
      ctx.beginPath();
      ctx.arc(ex, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#070709';
      ctx.stroke();

      const px = ex + (i === 0 ? jitterX : -jitterX * 0.8);
      const py = i === 0 ? jitterY : -jitterY * 0.9;
      ctx.beginPath();
      ctx.arc(px, py, r * 0.44, 0, Math.PI * 2);
      ctx.fillStyle = '#070709';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px - 2.5, py - 2.5, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    });
    ctx.restore();
    return;
  }

  // Default: Crash Visor (expressive LED visor bar)
  ctx.beginPath();
  ctx.roundRect(-42, -13, 84, 24, 10);
  ctx.fillStyle = '#0A0B0F';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#00F0FF';
  ctx.stroke();

  ctx.fillStyle = expression === 'dizzy' ? '#FF4D00' : '#00F0FF';
  if (expression === 'dizzy') {
    // > < X_X LED eyes
    ctx.strokeStyle = '#FF4D00';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-28, -5);
    ctx.lineTo(-16, 0);
    ctx.lineTo(-28, 5);
    ctx.moveTo(28, -5);
    ctx.lineTo(16, 0);
    ctx.lineTo(28, 5);
    ctx.stroke();
  } else if (expression === 'ouch') {
    ctx.fillStyle = '#CCFF00';
    ctx.fillRect(-28, -4, 16, 8);
    ctx.fillRect(12, -4, 16, 8);
  } else {
    ctx.beginPath();
    ctx.arc(-20, -1, 5.5, 0, Math.PI * 2);
    ctx.arc(20, -1, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawTargetBody(ctx, targetId, state) {
  const {
    time = 0,
    wobble = 0,
    hitFlash = 0,
    integrity = 100,
    customization = {},
    ledPulse = 0,
  } = state;

  const expression = hitFlash > 0.35 ? 'dizzy' : integrity < 55 ? 'ouch' : 'idle';

  if (targetId === 'zorgon') {
    drawZorgon(ctx, time, wobble, hitFlash, expression);
    return;
  }
  if (targetId === '404-bot') {
    draw404Bot(ctx, time, wobble, hitFlash, expression, integrity);
    return;
  }
  if (targetId === 'heavy-bag') {
    drawHeavyBag(ctx, time, wobble, hitFlash, ledPulse);
    return;
  }

  // Default: MR. GLITCH (Yellow/Black Wobbly Crash-Test Dummy)
  drawMrGlitch(ctx, time, wobble, hitFlash, expression, customization);
}

export function traceTargetClipPath(ctx, targetId) {
  ctx.beginPath();
  if (targetId === 'zorgon') {
    ctx.roundRect(-78, -140, 156, 290, 68);
  } else if (targetId === '404-bot') {
    ctx.roundRect(-84, -138, 168, 282, 24);
  } else if (targetId === 'heavy-bag') {
    ctx.roundRect(-66, -148, 132, 304, 42);
  } else {
    // Mr. Glitch combined silhouette bounds
    ctx.roundRect(-88, -146, 176, 300, 56);
  }
}

function drawMrGlitch(ctx, time, wobble, hitFlash, expression, customization) {
  const headgear = customization.headgear || 'none';
  const eyewear = customization.eyewear || 'visor';
  const sticker = customization.sticker || 'CRASH TEST';

  // Dangling Spring Arms (swinging with opposite wobble lag)
  const armSwing = wobble * 0.42 + Math.sin(time * 2.2) * 0.04;
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(side * 66, 10);
    ctx.rotate(armSwing * side * 0.4 + wobble * 0.25);
    // Arm rod
    ctx.beginPath();
    ctx.roundRect(-12, 0, 24, 92, 12);
    ctx.fillStyle = hitFlash > 0.2 ? '#FFE97D' : '#E8B800';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#070709';
    ctx.stroke();

    // Wrist joint band
    ctx.fillStyle = '#111216';
    ctx.fillRect(-12, 58, 24, 10);

    // Glove mitt
    ctx.beginPath();
    ctx.arc(0, 96, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#191B22';
    ctx.fill();
    ctx.strokeStyle = '#CCFF00';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  });

  // Torso (Volumetric 2.5D crash-test shell)
  const torsoGrad = ctx.createLinearGradient(-64, -25, 64, 135);
  torsoGrad.addColorStop(0, hitFlash > 0.25 ? '#FFF394' : '#FFD400');
  torsoGrad.addColorStop(0.55, '#EAB308');
  torsoGrad.addColorStop(1, '#854D0E');

  ctx.beginPath();
  ctx.roundRect(-64, -18, 128, 152, 34);
  ctx.fillStyle = torsoGrad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#070709';
  ctx.stroke();

  // Torso specular highlight rim
  ctx.beginPath();
  ctx.roundRect(-52, -8, 18, 124, 9);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fill();

  // Chest Crash-Test Quadrant Target Emblem
  ctx.save();
  ctx.translate(0, 42);
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.fillStyle = '#070709';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 24, 0, Math.PI / 2);
  ctx.closePath();
  ctx.fillStyle = '#FFD400';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 24, Math.PI, Math.PI * 1.5);
  ctx.closePath();
  ctx.fillStyle = '#FFD400';
  ctx.fill();
  ctx.restore();

  // Chest Sticker Banner
  ctx.save();
  ctx.translate(0, 96);
  ctx.rotate(-0.04);
  ctx.beginPath();
  ctx.roundRect(-52, -14, 104, 28, 6);
  ctx.fillStyle =
    sticker === 'I HATE MONDAYS'
      ? '#FF4D00'
      : sticker === '404 BRAIN NOT FOUND'
        ? '#00F0FF'
        : sticker === 'FRAGILE'
          ? '#F4F4F6'
          : '#CCFF00';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#070709';
  ctx.stroke();

  ctx.fillStyle = '#070709';
  ctx.font = '700 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(sticker, 0, 1);
  ctx.restore();

  // Hydraulic Spring Neck
  ctx.fillStyle = '#1F232D';
  ctx.fillRect(-16, -42, 32, 28);
  ctx.strokeStyle = '#CCFF00';
  ctx.lineWidth = 2;
  for (let y = -36; y <= -20; y += 7) {
    ctx.beginPath();
    ctx.moveTo(-18, y);
    ctx.lineTo(18, y);
    ctx.stroke();
  }

  // Bobble Head (tilts extra on wobble)
  ctx.save();
  ctx.rotate(wobble * 0.12);

  // Twin Dummy Antennae (behind head)
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(side * 28, -128);
    ctx.quadraticCurveTo(side * 42, -158, side * 46, -172);
    ctx.strokeStyle = '#8E929F';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(side * 46, -174, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = side === -1 ? '#CCFF00' : '#FF4D00';
    ctx.fill();
    ctx.strokeStyle = '#070709';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Head Dome
  const headGrad = ctx.createRadialGradient(-18, -104, 12, 0, -86, 68);
  headGrad.addColorStop(0, hitFlash > 0.25 ? '#FFF9B8' : '#FFE44D');
  headGrad.addColorStop(0.65, '#EAB308');
  headGrad.addColorStop(1, '#854D0E');

  ctx.beginPath();
  ctx.roundRect(-52, -138, 104, 102, 46);
  ctx.fillStyle = headGrad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#070709';
  ctx.stroke();

  // Crash-test helmet black quadrants
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-50, -136, 100, 98, 44);
  ctx.clip();
  ctx.fillStyle = '#111216';
  ctx.fillRect(-52, -142, 52, 34);
  ctx.fillStyle = '#111216';
  ctx.fillRect(0, -142, 52, 16);
  ctx.restore();

  // Eyewear
  drawEyewear(ctx, eyewear, expression, wobble, time);

  // Mouth / Jaw Expression
  ctx.save();
  ctx.translate(0, -52);
  ctx.strokeStyle = '#070709';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  if (expression === 'dizzy') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#070709';
    ctx.fill();
  } else if (expression === 'ouch') {
    ctx.beginPath();
    ctx.moveTo(-18, 2);
    ctx.lineTo(-9, -4);
    ctx.lineTo(0, 3);
    ctx.lineTo(9, -4);
    ctx.lineTo(18, 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, -3, 14, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();

  // Custom Headgear
  if (headgear === 'beanie') drawAccessoryPropellerBeanie(ctx, time, wobble);
  if (headgear === 'tinfoil') drawAccessoryTinFoil(ctx, wobble);
  if (headgear === 'crown') drawAccessoryCrown(ctx, wobble);

  ctx.restore();
}

function drawZorgon(ctx, time, wobble, hitFlash, expression) {
  // Wiggly Side Arms
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(side * 66, 20);
    ctx.rotate(wobble * 0.45 + Math.sin(time * 3 + side) * 0.09);
    ctx.beginPath();
    ctx.roundRect(-11, 0, 22, 82, 11);
    ctx.fillStyle = '#84CC16';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#070709';
    ctx.stroke();
    ctx.restore();
  });

  // Plump Alien Torso (Spacesuit + Neon Slime belly)
  const suitGrad = ctx.createLinearGradient(-68, -20, 68, 140);
  suitGrad.addColorStop(0, '#3B1E7A');
  suitGrad.addColorStop(0.55, '#24124D');
  suitGrad.addColorStop(1, '#110926');

  ctx.beginPath();
  ctx.roundRect(-68, -20, 136, 158, 52);
  ctx.fillStyle = suitGrad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#070709';
  ctx.stroke();

  // Glowing EQ chest meter
  ctx.beginPath();
  ctx.roundRect(-42, 24, 84, 52, 12);
  ctx.fillStyle = '#070709';
  ctx.fill();
  ctx.strokeStyle = '#00F0FF';
  ctx.lineWidth = 2;
  ctx.stroke();

  const bars = 6;
  for (let i = 0; i < bars; i++) {
    const h = 10 + Math.abs(Math.sin(time * 7 + i * 0.9 + wobble * 5)) * 28;
    ctx.fillStyle = i % 2 === 0 ? '#CCFF00' : '#00F0FF';
    ctx.fillRect(-34 + i * 12, 68 - h, 8, h);
  }

  // Head + Twin Alien Antennae
  ctx.save();
  ctx.rotate(wobble * 0.14);

  [-1, 1].forEach((side) => {
    const sway = Math.sin(time * 5 + side) * 6 + wobble * 18;
    ctx.beginPath();
    ctx.moveTo(side * 22, -130);
    ctx.quadraticCurveTo(side * 34 + sway, -162, side * 38 + sway, -176);
    ctx.strokeStyle = '#A3E635';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(side * 38 + sway, -178, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#00F0FF';
    ctx.fill();
    ctx.strokeStyle = '#070709';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });

  // Bulbous Neon Alien Head
  const alienGrad = ctx.createRadialGradient(-16, -98, 12, 0, -80, 68);
  alienGrad.addColorStop(0, hitFlash > 0.25 ? '#ECFFB0' : '#BEF264');
  alienGrad.addColorStop(0.65, '#84CC16');
  alienGrad.addColorStop(1, '#3F6212');

  ctx.beginPath();
  ctx.ellipse(0, -82, 58, 54, 0, 0, Math.PI * 2);
  ctx.fillStyle = alienGrad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#070709';
  ctx.stroke();

  // Oversized Cyber Headphones
  ctx.beginPath();
  ctx.arc(0, -88, 63, Math.PI * 1.06, Math.PI * 1.94);
  ctx.strokeStyle = '#181B24';
  ctx.lineWidth = 11;
  ctx.stroke();
  ctx.strokeStyle = '#00F0FF';
  ctx.lineWidth = 3;
  ctx.stroke();

  [-62, 62].forEach((hx) => {
    ctx.beginPath();
    ctx.roundRect(hx - 12, -104, 24, 44, 11);
    ctx.fillStyle = '#111216';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#00F0FF';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(hx, -82, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#CCFF00';
    ctx.fill();
  });

  // 3 Goofy Eyes
  const eyePositions = [
    { x: -24, y: -82, r: 13 },
    { x: 0, y: -102, r: 11 },
    { x: 24, y: -82, r: 13 },
  ];
  eyePositions.forEach((eye, idx) => {
    ctx.beginPath();
    ctx.arc(eye.x, eye.y, eye.r, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#070709';
    ctx.stroke();

    if (expression === 'dizzy') {
      ctx.strokeStyle = '#FF4D00';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(eye.x - 5, eye.y - 5);
      ctx.lineTo(eye.x + 5, eye.y + 5);
      ctx.moveTo(eye.x + 5, eye.y - 5);
      ctx.lineTo(eye.x - 5, eye.y + 5);
      ctx.stroke();
    } else {
      const px = eye.x + Math.sin(time * 2 + idx) * 2.5 + wobble * 5;
      ctx.beginPath();
      ctx.arc(px, eye.y, eye.r * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = '#070709';
      ctx.fill();
    }
  });

  // Goofy toothy grin
  ctx.beginPath();
  ctx.arc(0, -56, 18, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.fillStyle = '#070709';
  ctx.fill();
  ctx.fillStyle = '#F4F4F6';
  ctx.fillRect(-7, -54, 6, 7);
  ctx.fillRect(3, -54, 6, 7);

  ctx.restore();
}

function draw404Bot(ctx, time, wobble, hitFlash, expression, integrity) {
  // Clamp Arms
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(side * 68, 22);
    ctx.rotate(wobble * 0.35 * side);
    ctx.fillStyle = '#2A2F3D';
    ctx.strokeStyle = '#070709';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-10, 0, 20, 74, 6);
    ctx.fill();
    ctx.stroke();

    // Claw pincer
    ctx.beginPath();
    ctx.arc(0, 86, 14, Math.PI * 0.25, Math.PI * 1.75);
    ctx.strokeStyle = '#FF4D00';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  });

  // Steel Chassis Body
  const bodyGrad = ctx.createLinearGradient(-64, 0, 64, 140);
  bodyGrad.addColorStop(0, '#323746');
  bodyGrad.addColorStop(0.5, '#1D212B');
  bodyGrad.addColorStop(1, '#0F1117');

  ctx.beginPath();
  ctx.roundRect(-62, -6, 124, 140, 20);
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#070709';
  ctx.stroke();

  // Chassis Vent Slots & Floppy Drive
  ctx.fillStyle = '#070709';
  ctx.fillRect(-40, 20, 80, 14);
  ctx.fillStyle = '#FF4D00';
  ctx.fillRect(22, 24, 12, 6);

  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 3;
  for (let y = 52; y <= 98; y += 14) {
    ctx.beginPath();
    ctx.moveTo(-36, y);
    ctx.lineTo(36, y);
    ctx.stroke();
  }

  // CRT Monitor Head
  ctx.save();
  ctx.rotate(wobble * 0.08);

  // Rabbit-ear antennae
  ctx.strokeStyle = '#8E929F';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-18, -134);
  ctx.lineTo(-44, -172);
  ctx.moveTo(18, -134);
  ctx.lineTo(44, -172);
  ctx.stroke();

  const crtGrad = ctx.createLinearGradient(-76, -138, 76, -18);
  crtGrad.addColorStop(0, '#464C5E');
  crtGrad.addColorStop(1, '#1E222D');

  ctx.beginPath();
  ctx.roundRect(-76, -136, 152, 120, 22);
  ctx.fillStyle = crtGrad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#070709';
  ctx.stroke();

  // CRT Curved Glass Screen
  ctx.beginPath();
  ctx.roundRect(-60, -122, 120, 92, 14);
  ctx.fillStyle = hitFlash > 0.2 ? '#2B0900' : '#081218';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = hitFlash > 0.2 ? '#FF4D00' : '#00F0FF';
  ctx.stroke();

  // Pixel Face inside CRT
  ctx.fillStyle = hitFlash > 0.2 || integrity < 45 ? '#FF4D00' : '#00F0FF';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const glitchOffset = hitFlash > 0.15 ? Math.sin(time * 90) * 6 : 0;
  const faceText =
    expression === 'dizzy'
      ? '>_< ERR!'
      : expression === 'ouch'
        ? '404 :('
        : '[O _ O]';
  ctx.fillText(faceText, glitchOffset, -76);

  // Subtle scanlines on CRT
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let sy = -118; sy < -32; sy += 6) {
    ctx.fillRect(-58, sy, 116, 2);
  }

  ctx.restore();
}

function drawHeavyBag(ctx, time, wobble, hitFlash, ledPulse) {
  // Heavy Steel Chain Collar at top
  ctx.fillStyle = '#252935';
  ctx.strokeStyle = '#070709';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-36, -148, 72, 24, 8);
  ctx.fill();
  ctx.stroke();

  // Matte Kevlar Cylinder Bag
  const bagGrad = ctx.createLinearGradient(-64, -120, 64, 150);
  bagGrad.addColorStop(0, hitFlash > 0.25 ? '#363C4E' : '#1E212B');
  bagGrad.addColorStop(0.32, '#2B303F');
  bagGrad.addColorStop(0.75, '#111319');
  bagGrad.addColorStop(1, '#070709');

  ctx.beginPath();
  ctx.roundRect(-62, -132, 124, 286, 40);
  ctx.fillStyle = bagGrad;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#070709';
  ctx.stroke();

  // Highlight sheen stripe
  ctx.beginPath();
  ctx.roundRect(-44, -110, 14, 240, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  ctx.fill();

  // Hazard caution band
  ctx.save();
  ctx.beginPath();
  ctx.rect(-60, -96, 120, 28);
  ctx.clip();
  ctx.fillStyle = '#FF4D00';
  ctx.fillRect(-60, -96, 120, 28);
  ctx.fillStyle = '#070709';
  for (let x = -80; x < 90; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, -96);
    ctx.lineTo(x + 12, -96);
    ctx.lineTo(x - 2, -68);
    ctx.lineTo(x - 14, -68);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Digital Impact-Sensor LED Rings
  const ringCount = 4;
  const activeEnergy = Math.min(1, ledPulse + Math.abs(wobble) * 1.4);
  for (let i = 0; i < ringCount; i++) {
    const ry = -28 + i * 38;
    const threshold = i / ringCount;
    const lit = activeEnergy > threshold;
    ctx.beginPath();
    ctx.roundRect(-58, ry, 116, 10, 5);
    ctx.fillStyle = lit ? (i === 0 ? '#FF4D00' : '#CCFF00') : '#101218';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Brand Stencil
  ctx.fillStyle = 'rgba(244,244,246,0.45)';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KEVLAR // LAB-BAG', 0, 126);
}
