export type ShapeType = 'circle' | 'square' | 'triangle' | 'mixed';

export interface Vector2 {
  x: number;
  y: number;
}

export interface Particle {
  id: string;
  pos: Vector2;
  vel: Vector2;
  radius: number;
  mass: number;
  color: string;
  shape: 'circle' | 'square' | 'triangle';
  rotation: number; // visual rotation
  angularVel: number;
}

export interface GlobalSettings {
  isPlaying: boolean;
  timeScale: number; // 0.1 to 3
  gravityMultiplier: number; // 0 to 3
  rotationSpeedMultiplier: number; // 0 to 5
  bounciness: number; // 0.1 to 1 (restitution)
  objectShape: ShapeType;
  objectColor: string;
}

export interface SimulationPreset {
  id: string;
  name: string;
  description: string;
  containerSides: number; // 3 = triangle, 4 = square, etc.
  baseGravity: number;
  baseFriction: number; // Air resistance (0.99 etc)
  baseRotationSpeed: number;
  ballCount: number;
  ballSizeMin: number;
  ballSizeMax: number;
}