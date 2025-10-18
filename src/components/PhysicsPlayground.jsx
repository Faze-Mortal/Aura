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
  const particlesRef = useRef(Array.from({ length: PARTICLE_COUNT }, getRandomParticle));
  const buttonRef = useRef(null);
  const lastPinchState = useRef(false);
  const hoveredRef = useRef(false);
  const [buttonHovered, setButtonHovered] = useState(false);
  const landmarksRef = useRef(landmarks);
  const rafIdRef = useRef(0);

  // Keep latest landmarks in a ref (no re-renders)
  useEffect(() => {
    landmarksRef.current = landmarks;
  }, [landmarks]);

  const scatterParticles = () => {
    console.log('Scattering particles!');
    // Randomize velocities without causing React re-render
    const arr = particlesRef.current;
    for (let i = 0; i < arr.length; i++) {
      arr[i] = {
        ...arr[i],
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
      };
    }
  };

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d');

    const draw = () => {
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, 2 * Math.PI);
        ctx.fillStyle = p.color;
        ctx.shadowColor = '#00c6fb';
        ctx.shadowBlur = 16;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Optional: draw a small pointer at pinch center for aiming
      const lms = landmarksRef.current;
      if (lms && lms.length > 0) {
        const hand = lms[0].map(pt => ({ ...pt, x: 1 - pt.x }));
        const thumb = hand[4];
        const index = hand[8];
        const cx = ((thumb.x + index.x) / 2) * WIDTH;
        const cy = ((thumb.y + index.y) / 2) * HEIGHT;
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, 2 * Math.PI);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    };

    const update = () => {
      // Read latest landmarks
      const lms = landmarksRef.current;

      // Compute palm center if available
      let palm = null;
      if (lms && lms.length > 0) {
        const hand = lms[0].map(pt => ({ ...pt, x: 1 - pt.x }));
        const palmIndices = [0, 1, 2, 5, 9, 13, 17];
        let px = 0, py = 0;
        for (let i = 0; i < palmIndices.length; i++) {
          const idx = palmIndices[i];
          px += hand[idx].x;
          py += hand[idx].y;
        }
        px /= palmIndices.length;
        py /= palmIndices.length;
        palm = { x: px, y: py };
      }

      // Update particles in-place
      const arr = particlesRef.current;
      for (let i = 0; i < arr.length; i++) {
        const p = arr[i];
        let { x, y, vx, vy, radius } = p;
        if (palm) {
          const px = palm.x * WIDTH;
          const py = palm.y * HEIGHT;
          const dx = x - px;
          const dy = y - py;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 100) {
            const force = ((100 - dist) / 100) * 2;
            vx += (dx / dist) * force;
            vy += (dy / dist) * force;
          }
        }
        // Smoothing velocity
        vx = p.vx * 0.7 + vx * 0.3;
        vy = p.vy * 0.7 + vy * 0.3;
        // Move
        x += vx;
        y += vy;
        // Bounce
        if (x < radius || x > WIDTH - radius) vx *= -0.8;
        if (y < radius || y > HEIGHT - radius) vy *= -0.8;
        x = Math.max(radius, Math.min(WIDTH - radius, x));
        y = Math.max(radius, Math.min(HEIGHT - radius, y));
        // Friction
        vx *= 0.98;
        vy *= 0.98;
        arr[i] = { ...p, x, y, vx, vy };
      }

      // Hover and pinch detection over the button region
      if (lms && lms.length > 0) {
        const hand = lms[0].map(pt => ({ ...pt, x: 1 - pt.x }));
        const thumb = hand[4];
        const index = hand[8];
        // Use pinch center for targeting
        const cursorX = ((thumb.x + index.x) / 2) * WIDTH;
        const cursorY = ((thumb.y + index.y) / 2) * HEIGHT;

        // Compute precise button bounds in canvas coordinates
        const canvasEl = canvasRef.current;
        const buttonEl = buttonRef.current;
        if (canvasEl && buttonEl) {
          const canvasRect = canvasEl.getBoundingClientRect();
          const buttonRect = buttonEl.getBoundingClientRect();
          const scaleX = WIDTH / canvasRect.width;
          const scaleY = HEIGHT / canvasRect.height;
          // Expand hitbox slightly for easier targeting
          const margin = 6;
          const buttonLeft = (buttonRect.left - canvasRect.left) * scaleX - margin;
          const buttonRight = (buttonRect.right - canvasRect.left) * scaleX + margin;
          const buttonTop = (buttonRect.top - canvasRect.top) * scaleY - margin;
          const buttonBottom = (buttonRect.bottom - canvasRect.top) * scaleY + margin;

          const over = cursorX >= buttonLeft && cursorX <= buttonRight && cursorY >= buttonTop && cursorY <= buttonBottom;
          if (over !== hoveredRef.current) {
            hoveredRef.current = over;
            setButtonHovered(over);
          }

          const pinch = isPinching(lms);
          // Trigger on pinch PRESS edge while over button for better responsiveness
          if (over && pinch && !lastPinchState.current) {
            console.log('Triggering scatter!');
            scatterParticles();
          }
          lastPinchState.current = pinch;
        }
      } else {
        if (hoveredRef.current) {
          hoveredRef.current = false;
          setButtonHovered(false);
        }
      }

      draw();
      rafIdRef.current = requestAnimationFrame(update);
    };

    rafIdRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafIdRef.current);
  }, []);

  return (
    <>
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} style={{ position: 'absolute', left: 0, top: 0, zIndex: 4, borderRadius: '20px', pointerEvents: 'none' }} />
      <button
        ref={buttonRef}
        onClick={scatterParticles}
        style={{
          position: 'absolute',
          right: 32,
          bottom: 32,
          zIndex: 10,
          padding: '1em 2em',
          borderRadius: '16px',
          background: buttonHovered 
            ? 'linear-gradient(90deg, #00e5ff 0%, #0080ff 100%)'
            : 'linear-gradient(90deg, #00c6fb 0%, #005bea 100%)',
          color: '#fff',
          fontWeight: 700,
          fontSize: '1.2rem',
          boxShadow: buttonHovered 
            ? '0 0 32px #00e5ff, 0 0 16px #00e5ff'
            : '0 0 24px #00c6fb',
          border: 'none',
          cursor: 'pointer',
          outline: 'none',
          transform: buttonHovered ? 'scale(1.05)' : 'scale(1)',
          transition: 'all 0.2s ease',
        }}
      >
        Scatter Balls
      </button>
    </>
  );
};

export default PhysicsPlayground;
