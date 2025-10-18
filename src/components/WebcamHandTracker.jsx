import FPSCounter from './FPSCounter';
import React, { useRef, useEffect, useState } from 'react';
import Playground from './Playground';
import PhysicsPlayground from './PhysicsPlayground';
import ModeSwitcher from './ModeSwitcher';

const WIDTH = 640;
const HEIGHT = 480;

const WebcamHandTracker = () => {
  const [mode, setMode] = useState('cursor');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [error, setError] = useState(null);
  const [landmarks, setLandmarks] = useState([]);
  const framesSinceLastDetection = useRef(0);
  const FRAME_THRESHOLD = 10; // Keep landmarks for ~10 frames

  useEffect(() => {
    let handsInstance = null;
    let camera = null;
    let animationId = 0;

    const loadScript = (src) => new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === 'true') return resolve();
        existing.addEventListener('load', () => resolve());
        existing.addEventListener('error', reject);
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => { s.dataset.loaded = 'true'; resolve(); };
      s.onerror = reject;
      document.head.appendChild(s);
    });

    const drawLandmarks = (hands) => {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      if (!hands || hands.length === 0) return;

      const connections = [
        [0, 1], [1, 2], [2, 3], [3, 4],
        [0, 5], [5, 6], [6, 7], [7, 8],
        [0, 9], [9, 10], [10, 11], [11, 12],
        [0, 13], [13, 14], [14, 15], [15, 16],
        [0, 17], [17, 18], [18, 19], [19, 20],
        [5, 9], [9, 13], [13, 17]
      ];

      ctx.strokeStyle = '#64FFDA';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;

      hands.forEach((hand) => {
        // connections
        connections.forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(hand[a].x * WIDTH, hand[a].y * HEIGHT);
          ctx.lineTo(hand[b].x * WIDTH, hand[b].y * HEIGHT);
          ctx.stroke();
        });
        // joints
        hand.forEach((p) => {
          ctx.beginPath();
          ctx.arc(p.x * WIDTH, p.y * HEIGHT, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#64FFDA';
          ctx.fill();
        });
      });
    };

    const run = async () => {
      // Load legacy MediaPipe Hands and Camera utils (browser-ready globals)
      const HANDS_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js';
      const CAMERA_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js';
      await loadScript(HANDS_URL);
      await loadScript(CAMERA_URL);

      handsInstance = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });
      handsInstance.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      handsInstance.onResults((results) => {
        const detected = results.multiHandLandmarks || [];
        if (detected.length > 0) {
          framesSinceLastDetection.current = 0;
          drawLandmarks(detected);
          setLandmarks(detected);
        } else {
          framesSinceLastDetection.current++;
          if (framesSinceLastDetection.current > FRAME_THRESHOLD) {
            drawLandmarks([]);
            setLandmarks([]);
          }
        }
      });

      // Setup webcam via MediaPipe Camera utility
      const videoEl = videoRef.current;
      if (!videoEl) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        videoEl.srcObject = stream;
      } catch (e) {
        setError('Webcam access denied or unavailable.');
        return;
      }
      videoEl.onloadedmetadata = () => {
        videoEl.play().then(() => setError(null)).catch(() => setError('Webcam access denied or unavailable.'));
      };

      camera = new window.Camera(videoEl, {
        onFrame: async () => {
          if (handsInstance) {
            await handsInstance.send({ image: videoEl });
          }
        },
        width: WIDTH,
        height: HEIGHT,
      });
      camera.start();
    };

    run();

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      try { if (handsInstance) handsInstance.close(); } catch {}
      try { if (camera && camera.stop) camera.stop(); } catch {}
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return (
    <div className="webcam-tracker" style={{ position: 'relative', width: WIDTH, height: HEIGHT, border: '2px solid var(--cyan)' }}>
      <FPSCounter landmarks={landmarks} />
      <ModeSwitcher mode={mode} setMode={setMode} />
      {error && <div className="error">{error}</div>}
      <video ref={videoRef} width={WIDTH} height={HEIGHT} style={{ display: error ? 'none' : 'block', position: 'absolute', left: 0, top: 0, zIndex: 1, transform: 'scaleX(-1)' }} />
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className="hand-canvas" style={{ position: 'absolute', left: 0, top: 0, zIndex: 2, pointerEvents: 'none', transform: 'scaleX(-1)' }} />
      {mode === 'cursor' && <Playground landmarks={landmarks} />}
      {mode === 'physics' && <PhysicsPlayground landmarks={landmarks} />}
  {/* Music mode removed */}
    </div>
  );
};

export default WebcamHandTracker;
