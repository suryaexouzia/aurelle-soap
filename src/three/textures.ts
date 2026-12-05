import * as THREE from 'three';

/**
 * Generates a luminous, pure creamy white (#FFFDF8) luxury soap albedo texture
 * with subtle blush/champagne warmth and soft inner-shadow shading inside the
 * engraved AURELLE logo so it looks physically carved into the bar.
 */
export function createSoapColorTexture(
  baseLight = '#b5cedbff',
  baseMid = '#abd3d7ff',
  baseEdge = '#a2ded8ff'
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size * 0.48,
    size * 0.44,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.72
  );
  grad.addColorStop(0, baseLight);
  grad.addColorStop(0.6, baseMid);
  grad.addColorStop(1, baseEdge);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle silky cream marbling
  ctx.globalAlpha = 0.07;
  for (let i = 0; i < 36; i++) {
    ctx.beginPath();
    const yStart = (i / 36) * size;
    ctx.moveTo(0, yStart);
    for (let x = 0; x <= size; x += 32) {
      const wave =
        Math.sin(x * 0.008 + i * 0.6) * 24 +
        Math.cos(x * 0.014 - i * 0.3) * 12;
      ctx.lineTo(x, yStart + wave);
    }
    ctx.strokeStyle = i % 2 === 0 ? '#FFFFFF' : '#F3DFDA';
    ctx.lineWidth = 10 + (i % 4) * 4;
    ctx.stroke();
  }

  // Ultra-fine pearlescent botanical micro-specks (very delicate, never muddy)
  ctx.globalAlpha = 0.14;
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.5 + rand() * 1.1;
    ctx.fillStyle = rand() > 0.5 ? '#E5D3B8' : '#E8C5C8';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle carved ambient-occlusion shading for the embossed AURELLE logo
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(size / 2, size / 2);

  // Delicate engraved oval ring
  ctx.strokeStyle = 'rgba(182, 162, 136, 0.24)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 210, 108, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Soft carved shadow inside AURELLE letters
  ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = 'rgba(176, 158, 134, 0.34)';
  ctx.font = '600 66px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AURELLE', 0, -4);

  ctx.fillStyle = 'rgba(176, 158, 134, 0.28)';
  ctx.font = '500 16px sans-serif';
  ctx.fillText('PURE BOTANICAL CARE', 0, 42);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Generates a high-contrast bump/emboss texture so the AURELLE logo
 * is physically engraved into the creamy soap surface.
 */
export function createSoapBumpTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#929292';
  ctx.fillRect(0, 0, size, size);

  // Fine silky cold-pressed micro-grain
  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 4500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const shade = Math.floor(138 + rand() * 16);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Deeply engraved oval crest + AURELLE typography
  ctx.save();
  ctx.translate(size / 2, size / 2);

  // Outer raised lip
  ctx.strokeStyle = '#C8C8C8';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(0, 0, 212, 110, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Inner carved groove
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 206, 105, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Deeply recessed AURELLE letters
  ctx.fillStyle = '#181818';
  ctx.font = '600 66px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AURELLE', 0, -4);

  ctx.fillStyle = '#2A2A2A';
  ctx.font = '500 16px sans-serif';
  ctx.fillText('PURE BOTANICAL CARE', 0, 42);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}
