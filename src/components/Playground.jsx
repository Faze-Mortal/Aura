import React, { useRef, useEffect, useState } from 'react';
import { isPointing, isPinching } from '../utils/gestureUtils';

const Playground = ({ landmarks }) => {
  const [dragging, setDragging] = useState(false);
  const [boxPos, setBoxPos] = useState({ x: 300, y: 200 });
  const [smoothedCursor, setSmoothedCursor] = useState({ x: 300, y: 200 });
  const cursorRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const update = () => {
      if (!landmarks || landmarks.length === 0) {
        animationRef.current = requestAnimationFrame(update);
        return;
      }
      
      const hand = landmarks[0];
      const indexTip = hand[8];
      const x = (1 - indexTip.x) * 640; // Flip x coordinate for interaction
      const y = indexTip.y * 480;
      
      // Enhanced smoothing for cursor stability
      setSmoothedCursor(prev => ({
        x: prev.x * 0.8 + x * 0.2,
        y: prev.y * 0.8 + y * 0.2
      }));

      const pointing = isPointing(landmarks);
      const pinching = isPinching(landmarks);
      
      if (pointing) {
        if (cursorRef.current) {
          cursorRef.current.style.left = `${smoothedCursor.x - 16}px`;
          cursorRef.current.style.top = `${smoothedCursor.y - 16}px`;
        }
        
        if (pinching) {
          if (!dragging && Math.abs(smoothedCursor.x - boxPos.x) < 40 && Math.abs(smoothedCursor.y - boxPos.y) < 40) {
            setDragging(true);
          }
        } else {
          setDragging(false);
        }
        
        if (dragging) {
          setBoxPos(prev => ({
            x: prev.x * 0.7 + smoothedCursor.x * 0.3,
            y: prev.y * 0.7 + smoothedCursor.y * 0.3
          }));
        }
      }
      
      animationRef.current = requestAnimationFrame(update);
    };

    animationRef.current = requestAnimationFrame(update);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [landmarks, dragging, boxPos.x, boxPos.y, smoothedCursor.x, smoothedCursor.y]);

  return (
    <div className="playground">
      <div
        ref={cursorRef}
        className="custom-cursor"
        style={{ position: 'absolute', width: 32, height: 32, borderRadius: '50%', background: 'rgba(0,198,251,0.7)', boxShadow: '0 0 16px #00c6fb', pointerEvents: 'none', left: boxPos.x, top: boxPos.y }}
      />
      <div
        className="draggable-box"
        style={{ position: 'absolute', left: boxPos.x - 40, top: boxPos.y - 40, width: 80, height: 80, borderRadius: 16, background: 'rgba(255,255,255,0.12)', boxShadow: '0 0 24px #00c6fb', border: '2px solid #00c6fb', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700 }}
      >
        Drag Me
      </div>
    </div>
  );
};

export default Playground;