import React, { useRef, useEffect, useState } from 'react';
import { isPointing, isPinching } from '../utils/gestureUtils';

const Playground = ({ landmarks }) => {
  const [dragging, setDragging] = useState(false);
  const [boxPos, setBoxPos] = useState({ x: 300, y: 200 });
  const [smoothedCursor, setSmoothedCursor] = useState({ x: 300, y: 200 });
  const cursorRef = useRef(null);
  const containerRef = useRef(null);
  const isMouseDragging = useRef(false);
  const mouseOffsetRef = useRef({ dx: 0, dy: 0 });

  useEffect(() => {
    if (!landmarks || landmarks.length === 0) return;
    
    const hand = landmarks[0];
    const indexTip = hand[8];
    const x = (1 - indexTip.x) * 640; // Flip x coordinate for mirrored video
    const y = indexTip.y * 480;
    
    // Smooth cursor movement
    setSmoothedCursor(prev => ({
      x: prev.x * 0.7 + x * 0.3,
      y: prev.y * 0.7 + y * 0.3
    }));
  }, [landmarks]);

  useEffect(() => {
    if (!landmarks || landmarks.length === 0) return;

    const pinching = isPinching(landmarks);
    
    // Update cursor position
    if (cursorRef.current) {
      cursorRef.current.style.left = `${smoothedCursor.x - 16}px`;
      cursorRef.current.style.top = `${smoothedCursor.y - 16}px`;
    }
    
    // Handle drag start/stop
    if (pinching && !dragging) {
      // Check if cursor is over the box
      const distance = Math.sqrt(
        Math.pow(smoothedCursor.x - boxPos.x, 2) + 
        Math.pow(smoothedCursor.y - boxPos.y, 2)
      );
      if (distance < 60) {
        setDragging(true);
      }
    } else if (!pinching && dragging) {
      setDragging(false);
    }
    
    // Update box position while dragging
    if (dragging && pinching) {
      setBoxPos({
        x: smoothedCursor.x,
        y: smoothedCursor.y
      });
    }
  }, [landmarks, smoothedCursor, dragging, boxPos.x, boxPos.y]);

  // Mouse drag fallback
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onMouseMove = (e) => {
      if (!isMouseDragging.current) return;
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - mouseOffsetRef.current.dx;
      const y = e.clientY - rect.top - mouseOffsetRef.current.dy;
      setBoxPos({ x: Math.max(0, Math.min(640, x)), y: Math.max(0, Math.min(480, y)) });
    };
    const onMouseUp = () => { isMouseDragging.current = false; };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const onMouseDownBox = (e) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cursorX = e.clientX - rect.left;
    const cursorY = e.clientY - rect.top;
    mouseOffsetRef.current = { dx: cursorX - boxPos.x, dy: cursorY - boxPos.y };
    isMouseDragging.current = true;
  };

  return (
    <div
      ref={containerRef}
      className="playground"
      style={{ position: 'absolute', left: 0, top: 0, width: 640, height: 480, zIndex: 20, border: 'none', pointerEvents: 'none' }}
    >
      <div
        ref={cursorRef}
        className="cursor-dot"
        style={{ left: boxPos.x, top: boxPos.y, zIndex: 25, pointerEvents: 'none' }}
      />
      <div
        className="draggable-box"
        onMouseDown={onMouseDownBox}
        style={{ left: boxPos.x - 50, top: boxPos.y - 50, width: 100, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--cyan)', fontWeight: 600, background:'rgba(100,255,218,0.08)', border: '2px solid var(--cyan)', pointerEvents: 'auto', zIndex: 30 }}
      >
        DRAG ME
      </div>
    </div>
  );
};

export default Playground;