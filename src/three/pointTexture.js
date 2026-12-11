import * as THREE from 'three';

let cachedCircleTexture = null;

/**
 * Shared radial-softened bokeh sprite texture so 3D point clouds render
 * as luminous circular nodes rather than sharp square pixels.
 */
export function getCircularPointTexture() {
  if (cachedCircleTexture) return cachedCircleTexture;

  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.88)');
    grad.addColorStop(0.68, 'rgba(255, 255, 255, 0.25)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  cachedCircleTexture = new THREE.CanvasTexture(canvas);
  cachedCircleTexture.needsUpdate = true;
  return cachedCircleTexture;
}
