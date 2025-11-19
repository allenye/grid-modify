import React, { useEffect, useRef } from 'react';
import { GlobalSettings, SimulationPreset, Particle, Vector2 } from '../types';
import { Vec2, generatePolygonVertices, randomRange, hexToRgb } from '../utils/math';

interface KineticCanvasProps {
  preset: SimulationPreset;
  settings: GlobalSettings;
}

export const KineticCanvas: React.FC<KineticCanvasProps> = ({ preset, settings }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  
  // Mutable physics state
  const stateRef = useRef<{
    particles: Particle[];
    containerRotation: number;
    width: number;
    height: number;
  }>({
    particles: [],
    containerRotation: 0,
    width: 0,
    height: 0
  });

  // Initialize particles
  useEffect(() => {
    const particles: Particle[] = [];
    const { ballCount, ballSizeMin, ballSizeMax } = preset;

    for (let i = 0; i < ballCount; i++) {
      // Start near center to avoid spawning inside walls
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 50;
      const radius = randomRange(ballSizeMin, ballSizeMax);
      
      // Determine individual shape based on global setting
      let shape: Particle['shape'] = 'circle';
      if (settings.objectShape === 'mixed') {
        const r = Math.random();
        if (r < 0.33) shape = 'circle';
        else if (r < 0.66) shape = 'square';
        else shape = 'triangle';
      } else {
        shape = settings.objectShape as Particle['shape'];
      }

      particles.push({
        id: `p-${i}`,
        pos: { 
          x: Math.cos(angle) * dist, // Relative to center (0,0)
          y: Math.sin(angle) * dist 
        },
        vel: { 
          x: randomRange(-2, 2), 
          y: randomRange(-2, 2) 
        },
        radius,
        mass: radius, // Simple mass approx
        color: settings.objectColor,
        shape,
        rotation: Math.random() * Math.PI * 2,
        angularVel: randomRange(-0.1, 0.1)
      });
    }
    
    stateRef.current.particles = particles;
    stateRef.current.containerRotation = 0;
    
    // Reset particle shape if setting changes mid-simulation (without full reset)
    // We handle this in the loop usually, but explicit update here helps
  }, [preset, settings.objectShape]); // Re-init on preset or shape type change

  // Update colors if they change without resetting positions
  useEffect(() => {
    stateRef.current.particles.forEach(p => {
      p.color = settings.objectColor;
    });
  }, [settings.objectColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle Resize
    const handleResize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
        stateRef.current.width = canvas.width;
        stateRef.current.height = canvas.height;
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    // Physics Constants
    const SUBSTEPS = 4; // Increase stability

    // Animation Loop
    const animate = () => {
      const width = stateRef.current.width;
      const height = stateRef.current.height;
      const center: Vector2 = { x: width / 2, y: height / 2 };
      const particles = stateRef.current.particles;
      
      // Clear Screen
      ctx.fillStyle = '#0f172a'; // Match bg-slate-900
      ctx.fillRect(0, 0, width, height);

      if (!settings.isPlaying) {
        // Even if paused, render static state
        draw(ctx, center);
        requestRef.current = requestAnimationFrame(animate);
        return;
      }

      // Update Physics
      const dt = 1 * settings.timeScale;
      const gravity = { x: 0, y: preset.baseGravity * settings.gravityMultiplier };
      const rotSpeed = preset.baseRotationSpeed * settings.rotationSpeedMultiplier;
      
      // Rotate Container
      stateRef.current.containerRotation += rotSpeed * dt;

      // Generate Container Vertices
      // Container size relative to canvas
      const containerRadius = Math.min(width, height) * 0.42; 
      const wallVertices = generatePolygonVertices(
        preset.containerSides,
        containerRadius,
        stateRef.current.containerRotation,
        center
      );

      // --- Substepping Loop for Stability ---
      const stepDt = dt / SUBSTEPS;

      for (let step = 0; step < SUBSTEPS; step++) {
        particles.forEach(p => {
          // 1. Apply Forces
          p.vel = Vec2.add(p.vel, Vec2.mult(gravity, stepDt));
          p.vel = Vec2.mult(p.vel, preset.baseFriction); // Simple air friction
          
          // 2. Move
          // Since p.pos is relative to center 0,0 in initialization, let's keep it relative to world 0,0 for physics
          // Actually, initializing relative to center but moving in world space is cleaner
          // Let's assume p.pos is absolute world coordinates.
          // Fix initialization to add center offset if not done already.
          // *Quick fix for initialization logic*:
          // The init effect sets them relative to (0,0). Let's shift them to center on first frame if needed, 
          // or better, logic handles world coords. 
          // Let's assume p.pos is offset from center for physics calc to be easier with rotation? 
          // No, standard world coords are best.
          
          // On first run or resize, if particles are near 0,0 (top left), move them to center
          if (Vec2.magSq(p.pos) < 10000 && (center.x > 200)) {
             p.pos = Vec2.add(p.pos, center);
          }

          p.pos = Vec2.add(p.pos, Vec2.mult(p.vel, stepDt));
          p.rotation += p.angularVel * stepDt;

          // 3. Wall Collisions
          for (let i = 0; i < wallVertices.length; i++) {
            const p1 = wallVertices[i];
            const p2 = wallVertices[(i + 1) % wallVertices.length];
            
            // Wall Vector
            const wallVec = Vec2.sub(p2, p1);
            // Normal (pointing inward)
            // Vertices are clockwise or counter-clockwise?
            // generatePolygonVertices is CCW usually.
            // Let's calculate normal and ensure it points to center
            let normal = Vec2.normalize({ x: -wallVec.y, y: wallVec.x });
            
            // Check if normal points towards center
            const centerToWall = Vec2.sub(p1, center);
            if (Vec2.dot(centerToWall, normal) > 0) {
               // Normal pointing out, flip it
               normal = Vec2.mult(normal, -1);
            }

            // Distance from point to line
            // Project (Particle - P1) onto Normal
            const pToBall = Vec2.sub(p.pos, p1);
            const distance = Vec2.dot(pToBall, normal);

            // Collision?
            if (distance < p.radius) {
              // Resolve Position
              const overlap = p.radius - distance;
              p.pos = Vec2.add(p.pos, Vec2.mult(normal, overlap));

              // Reflect Velocity
              // Add some wall velocity transfer for realism (tangential friction)
              p.vel = Vec2.reflect(p.vel, normal);
              p.vel = Vec2.mult(p.vel, settings.bounciness);
              
              // Add some energy from rotating wall
              // Tangent velocity of wall at impact point
              const arm = Vec2.sub(p.pos, center);
              const tangVelMag = Vec2.mag(arm) * rotSpeed;
              // Tangent direction is perpendicular to arm
              const wallTangVel = Vec2.mult(Vec2.normalize({x: -arm.y, y: arm.x}), tangVelMag);
              
              // Add a fraction of wall velocity to ball
              p.vel = Vec2.add(p.vel, Vec2.mult(wallTangVel, 0.5));
            }
          }
        });

        // 4. Particle-Particle Collisions
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const p1 = particles[i];
            const p2 = particles[j];
            
            const distSq = Vec2.dist(p1.pos, p2.pos);
            const minDist = p1.radius + p2.radius;

            if (distSq < minDist) {
              const dist = distSq; // Optimization: distSq is not dist, fixing below
              
              // Correct distance calculation
              const realDist = Math.sqrt(Math.pow(p1.pos.x - p2.pos.x, 2) + Math.pow(p1.pos.y - p2.pos.y, 2));
              
              if (realDist < minDist) {
                const n = Vec2.normalize(Vec2.sub(p1.pos, p2.pos));
                
                // Separate
                const overlap = minDist - realDist;
                const separation = Vec2.mult(n, overlap * 0.5);
                p1.pos = Vec2.add(p1.pos, separation);
                p2.pos = Vec2.sub(p2.pos, separation);

                // Exchange velocities (Elastic)
                // v1' = v1 - 2*m2/(m1+m2) * dot(v1-v2, n) * n
                // Simplified for equal mass density (mass proprotional to radius or just radius)
                
                const relVel = Vec2.sub(p1.vel, p2.vel);
                const velAlongNormal = Vec2.dot(relVel, n);

                if (velAlongNormal > 0) continue; // Moving away

                const restitution = settings.bounciness;
                const impulseScalar = -(1 + restitution) * velAlongNormal;
                const totalMass = p1.mass + p2.mass;
                
                const impulse = Vec2.mult(n, impulseScalar);
                
                // Apply impulse
                const v1Change = Vec2.div(Vec2.mult(impulse, p2.mass), totalMass);
                const v2Change = Vec2.div(Vec2.mult(impulse, p1.mass), totalMass); // impulse is vector, negative applied to p2

                p1.vel = Vec2.add(p1.vel, v1Change);
                p2.vel = Vec2.sub(p2.vel, v2Change);
              }
            }
          }
        }
      } // End Substeps

      // Draw everything
      draw(ctx, center, wallVertices);

      requestRef.current = requestAnimationFrame(animate);
    };

    const draw = (ctx: CanvasRenderingContext2D, center: Vector2, wallVertices?: Vector2[]) => {
      // Draw Container
      if (!wallVertices) {
         // If draw called during pause, regen vertices
         const containerRadius = Math.min(stateRef.current.width, stateRef.current.height) * 0.42;
         wallVertices = generatePolygonVertices(
            preset.containerSides,
            containerRadius,
            stateRef.current.containerRotation,
            center
          );
      }

      ctx.beginPath();
      ctx.moveTo(wallVertices[0].x, wallVertices[0].y);
      for (let i = 1; i < wallVertices.length; i++) {
        ctx.lineTo(wallVertices[i].x, wallVertices[i].y);
      }
      ctx.closePath();
      ctx.strokeStyle = '#22d3ee'; // cyan-400
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = 'rgba(34, 211, 238, 0.05)'; // faint fill
      ctx.fill();

      // Draw Particles
      stateRef.current.particles.forEach(p => {
        ctx.save();
        ctx.translate(p.pos.x, p.pos.y);
        ctx.rotate(p.rotation);
        
        ctx.fillStyle = p.color;
        // Add glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;

        if (p.shape === 'square') {
           ctx.fillRect(-p.radius, -p.radius, p.radius * 2, p.radius * 2);
        } else if (p.shape === 'triangle') {
           ctx.beginPath();
           ctx.moveTo(0, -p.radius);
           ctx.lineTo(p.radius, p.radius);
           ctx.lineTo(-p.radius, p.radius);
           ctx.closePath();
           ctx.fill();
        } else {
           ctx.beginPath();
           ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
           ctx.fill();
        }

        ctx.restore();
      });
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [preset, settings]);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full block touch-none"
    />
  );
};