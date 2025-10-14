import React, { useEffect, useRef, useState } from 'react';

const FPSCounter = ({ landmarks }) => {
  const [fps, setFps] = useState(0);
  const lastFrame = useRef(performance.now());
  const frameCount = useRef(0);

  useEffect(() => {
    let running = true;
    function tick() {
      if (!running) return;
      
      // Only count frames where we actually detected landmarks
      if (landmarks && landmarks.length > 0) {
        frameCount.current++;
      }
      
      const now = performance.now();
      if (now - lastFrame.current > 1000) {
        setFps(frameCount.current);
        frameCount.current = 0;
        lastFrame.current = now;
      }
      requestAnimationFrame(tick);
    }
    tick();
    return () => { running = false; };
  }, []); // Remove landmarks dependency to prevent infinite loop

  return (
    <div style={{position:'absolute',top:16,right:16,zIndex:100,fontSize:'1rem',color:'#00c6fb',background:'rgba(16,21,34,0.7)',padding:'0.3em 0.8em',borderRadius:'8px',boxShadow:'0 0 8px #00c6fb',fontWeight:600}}>
      ML: {fps} FPS
    </div>
  );
};

export default FPSCounter;
