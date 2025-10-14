import React, { useRef, useEffect, useState } from 'react';
import { isPinching } from '../utils/gestureUtils';

const PARTICLE_COUNT = 40;
const WIDTH = 640;
const HEIGHT = 480;

function getRandomParticle() {
  return {
    x: Math.random() * WIDTH,
    y: Math.random() * HEIGHT,
    vx: (Math.random() - 0.5) * 2,
    vy: (Math.random() - 0.5) * 2,
    radius: 10 + Math.random() * 10,
    color: `rgba(0,198,251,${0.5 + Math.random() * 0.5})`,
  };
}

const PhysicsPlayground = ({ landmarks }) => {
  const canvasRef = useRef(null);
  const [particles, setParticles] = useState(() => Array.from({ length: PARTICLE_COUNT }, getRandomParticle));
  const [isPinchingButton, setIsPinchingButton] = useState(false);
  const buttonRef = useRef({ x: WIDTH - 120, y: HEIGHT - 120, width: 100, height: 60 });
  const animationRef = useRef(null);

  const scatterParticles = () => {
    setParticles(prev => prev.map(p => ({
      ...p,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8
    })));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, 2 * Math.PI);
        ctx.fillStyle = p.color;
        ctx.shadowColor = '#00c6fb';
        ctx.shadowBlur = 16;
        ctx.fill();
        ctx.shadowBlur = 0;
      });
    };

    const update = () => {
      // Check for pinch gesture on scatter button
      if (landmarks && landmarks.length > 0) {
        const pinching = isPinching(landmarks);
        if (pinching) {
          const hand = landmarks[0];
          const indexTip = hand[8];
          const thumbTip = hand[4];
          const pinchX = (1 - (indexTip.x + thumbTip.x) / 2) * WIDTH; // Flip x coordinate
          const pinchY = (indexTip.y + thumbTip.y) / 2 * HEIGHT;
          
          // Check if pinch is over the button
          const button = buttonRef.current;
          const isOverButton = pinchX >= button.x && pinchX <= button.x + button.width &&
                             pinchY >= button.y && pinchY <= button.y + button.height;
          
          if (isOverButton && !isPinchingButton) {
            setIsPinchingButton(true);
            scatterParticles();
          } else if (!isOverButton) {
            setIsPinchingButton(false);
          }
        } else {
          setIsPinchingButton(false);
        }

        // Palm push detection
        const hand = landmarks[0];
        const palmIndices = [0, 1, 2, 5, 9, 13, 17];
        let px = 0, py = 0;
        palmIndices.forEach(i => {
          px += hand[i].x;
          py += hand[i].y;
        });
        px /= palmIndices.length;
        py /= palmIndices.length;
        const palm = { x: 1 - px, y: py }; // Flip x coordinate

        // Update particles
        setParticles(prev => prev.map(p => {
          let { x, y, vx, vy, radius } = p;
          
          // If palm detected, apply force to nearby particles
          const pxPos = palm.x * WIDTH;
          const pyPos = palm.y * HEIGHT;
          const dx = x - pxPos;
          const dy = y - pyPos;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            const force = (100 - dist) / 100 * 2;
            vx += (dx / dist) * force;
            vy += (dy / dist) * force;
          }
          
          // Smoothing velocity
          vx = p.vx * 0.7 + vx * 0.3;
          vy = p.vy * 0.7 + vy * 0.3;
          
          // Move particle
          x += vx;
          y += vy;
          
          // Bounce off walls
          if (x < radius || x > WIDTH - radius) vx *= -0.8;
          if (y < radius || y > HEIGHT - radius) vy *= -0.8;
          x = Math.max(radius, Math.min(WIDTH - radius, x));
          y = Math.max(radius, Math.min(HEIGHT - radius, y));
          
          // Friction
          vx *= 0.98;
          vy *= 0.98;
          
          return { ...p, x, y, vx, vy };
        }));
      }

      draw();
      animationRef.current = requestAnimationFrame(update);
    };

    animationRef.current = requestAnimationFrame(update);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [particles, isPinchingButton, landmarks]); // Only depend on state, not the particles array directly

  return (
    <>
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} style={{ position: 'absolute', left: 0, top: 0, zIndex: 4, borderRadius: '20px', pointerEvents: 'none' }} />
      <button
        onClick={scatterParticles}
        style={{
          position: 'absolute',
          right: 32,
          bottom: 32,
          zIndex: 10,
          padding: '1em 2em',
          borderRadius: '16px',
          background: isPinchingButton 
            ? 'linear-gradient(90deg, #ff6b6b 0%, #ee5a24 100%)'
            : 'linear-gradient(90deg, #00c6fb 0%, #005bea 100%)',
          color: '#fff',
          fontWeight: 700,
          fontSize: '1.2rem',
          boxShadow: isPinchingButton 
            ? '0 0 24px #ff6b6b'
            : '0 0 24px #00c6fb',
          border: 'none',
          cursor: 'pointer',
          outline: 'none',
          transform: isPinchingButton ? 'scale(1.05)' : 'scale(1)',
          transition: 'all 0.2s ease',
        }}
      >
        {isPinchingButton ? 'Scattering!' : 'Scatter Balls'}
      </button>
      <div style={{position:'absolute',right:32,bottom:80,zIndex:10,color:'#00c6fb',fontWeight:600,fontSize:'1rem'}}>
        Pinch the button to scatter
      </div>
    </>
  );
};

export default PhysicsPlayground;