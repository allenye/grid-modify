import { Vector2 } from '../types';

export const Vec2 = {
  zero: (): Vector2 => ({ x: 0, y: 0 }),
  
  add: (v1: Vector2, v2: Vector2): Vector2 => ({ x: v1.x + v2.x, y: v1.y + v2.y }),
  
  sub: (v1: Vector2, v2: Vector2): Vector2 => ({ x: v1.x - v2.x, y: v1.y - v2.y }),
  
  mult: (v: Vector2, s: number): Vector2 => ({ x: v.x * s, y: v.y * s }),
  
  div: (v: Vector2, s: number): Vector2 => ({ x: v.x / s, y: v.y / s }),
  
  mag: (v: Vector2): number => Math.sqrt(v.x * v.x + v.y * v.y),
  
  magSq: (v: Vector2): number => v.x * v.x + v.y * v.y,
  
  normalize: (v: Vector2): Vector2 => {
    const m = Math.sqrt(v.x * v.x + v.y * v.y);
    return m === 0 ? { x: 0, y: 0 } : { x: v.x / m, y: v.y / m };
  },
  
  dot: (v1: Vector2, v2: Vector2): number => v1.x * v2.x + v1.y * v2.y,
  
  dist: (v1: Vector2, v2: Vector2): number => Math.sqrt(Math.pow(v2.x - v1.x, 2) + Math.pow(v2.y - v1.y, 2)),
  
  rotate: (v: Vector2, angle: number): Vector2 => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      x: v.x * cos - v.y * sin,
      y: v.x * sin + v.y * cos,
    };
  },

  reflect: (velocity: Vector2, normal: Vector2): Vector2 => {
    // r = d - 2(d.n)n
    const dot = velocity.x * normal.x + velocity.y * normal.y;
    return {
      x: velocity.x - 2 * dot * normal.x,
      y: velocity.y - 2 * dot * normal.y,
    };
  }
};

export const generatePolygonVertices = (
  sides: number, 
  radius: number, 
  rotationOffset: number, 
  center: Vector2
): Vector2[] => {
  const vertices: Vector2[] = [];
  const angleStep = (Math.PI * 2) / sides;
  
  for (let i = 0; i < sides; i++) {
    const angle = i * angleStep + rotationOffset;
    vertices.push({
      x: center.x + Math.cos(angle) * radius,
      y: center.y + Math.sin(angle) * radius
    });
  }
  return vertices;
};

export const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;

export const hexToRgb = (hex: string): string => {
    // Expand shorthand form (e.g. "03F") to full form (e.g. "0033FF")
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    hex = hex.replace(shorthandRegex, function(m, r, g, b) {
        return r + r + g + g + b + b;
    });

    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? `rgb(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)})` : 'rgb(255,255,255)';
}