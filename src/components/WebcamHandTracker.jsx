// ...existing code...

import React, { useEffect, useRef, useState } from "react";
import { HandLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import FPSCounter from './FPSCounter';
import Playground from './Playground';
import PhysicsPlayground from './PhysicsPlayground';
import ModeSwitcher from './ModeSwitcher';
import { detectSwipe } from '../utils/gestureUtils';

const WebcamHandTracker = () => {
  const [mode, setMode] = useState('cursor');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [error, setError] = useState(null);
  const [landmarks, setLandmarks] = useState([]);
  const handLandmarkerRef = useRef(null);
  const runningRef = useRef(false);
  const lastProcessTime = useRef(0);
  const TARGET_FPS = 20; // Target 20 FPS for ML processing
  const FRAME_INTERVAL = 1000 / TARGET_FPS;

  // Gesture-based mode switching (DISABLED - click only now)
  // useEffect(() => {
  //   if (!landmarks || landmarks.length === 0) return;
  //   // Use landmarks directly since they're already mirrored
  //   const swipe = detectSwipe(landmarks);
  //   
  //   // Cycle through modes with swipe gestures
  //   if (swipe === 'left') {
  //     const modes = ['cursor', 'physics', 'gallery'];
  //     const currentIndex = modes.indexOf(mode);
  //     const nextIndex = (currentIndex + 1) % modes.length;
  //     setMode(modes[nextIndex]);
  //   }
  //   if (swipe === 'right') {
  //     const modes = ['cursor', 'physics', 'gallery'];
  //     const currentIndex = modes.indexOf(mode);
  //     const prevIndex = (currentIndex - 1 + modes.length) % modes.length;
  //     setMode(modes[prevIndex]);
  //   }
  // }, [landmarks, mode]);

  useEffect(() => {
    let animationId;

    const init = async () => {
      try {
        // 1️⃣ Load the MediaPipe runtime
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm"
        );

        // 2️⃣ Initialize the hand landmarker model with performance optimizations
        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU", // Use GPU acceleration if available
          },
          numHands: 1, // Reduce to 1 hand for better performance
          runningMode: "VIDEO",
          minDetectionConfidence: 0.5, // Reduce processing for low-confidence detections
          minTrackingConfidence: 0.5,
        });

        // 3️⃣ Set up webcam
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 640 },
            height: { ideal: 480 },
            frameRate: { ideal: 30, max: 30 }
          } 
        });
        
        // Wait for video to be ready
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().then(() => {
            runningRef.current = true;
            processFrame();
          }).catch(console.error);
        };
      } catch (err) {
        console.error('Initialization error:', err);
        if (err.name === 'NotAllowedError') {
          setError('Webcam access denied. Please allow camera access and refresh.');
        } else if (err.name === 'NotFoundError') {
          setError('No webcam found. Please connect a camera and refresh.');
        } else {
          setError('Failed to initialize hand tracking. Please refresh and try again.');
        }
      }
    };

    const processFrame = async () => {
      if (!runningRef.current) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      // Only process if video is ready
      if (video.readyState < 2) {
        animationId = requestAnimationFrame(processFrame);
        return;
      }

      // Set canvas size once
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      // Clear previous frame
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw video frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      if (handLandmarkerRef.current) {
        const now = performance.now();
        
        // Throttle ML processing to target FPS
        if (now - lastProcessTime.current >= FRAME_INTERVAL) {
          lastProcessTime.current = now;
          
          try {
            const results = await handLandmarkerRef.current.detectForVideo(video, now);

            if (results.landmarks && results.landmarks.length > 0) {
              // Validate landmarks (don't flip - let components handle their own coordinate system)
              const validatedLandmarks = results.landmarks
                .filter(hand => hand && hand.length === 21) // Only accept hands with all 21 landmarks
                .map(hand => 
                  hand.map(pt => {
                    // Validate landmark coordinates
                    if (pt && typeof pt.x === 'number' && typeof pt.y === 'number' && 
                        pt.x >= 0 && pt.x <= 1 && pt.y >= 0 && pt.y <= 1) {
                      return { ...pt };
                    }
                    return null;
                  })
                )
                .filter(hand => hand.every(pt => pt !== null)); // Remove hands with invalid landmarks
              
              // Only update landmarks if we have valid data
              if (validatedLandmarks.length > 0) {
                setLandmarks(validatedLandmarks);
              }
              
              // Draw hand landmarks more efficiently
              ctx.strokeStyle = "#00ff00";
              ctx.lineWidth = 2;
              ctx.shadowColor = "#00ff00";
              ctx.shadowBlur = 10;
              
              // Draw skeleton overlay with proper connections (flip for display)
              validatedLandmarks.forEach((hand) => {
                if (!hand || hand.length < 21) return; // Ensure we have all 21 hand landmarks
                
                // Define hand connections (MediaPipe hand landmark connections)
                const connections = [
                  // Thumb
                  [0, 1], [1, 2], [2, 3], [3, 4],
                  // Index finger
                  [0, 5], [5, 6], [6, 7], [7, 8],
                  // Middle finger
                  [0, 9], [9, 10], [10, 11], [11, 12],
                  // Ring finger
                  [0, 13], [13, 14], [14, 15], [15, 16],
                  // Pinky
                  [0, 17], [17, 18], [18, 19], [19, 20],
                  // Palm
                  [5, 9], [9, 13], [13, 17]
                ];
                
                // Draw connections (no flip - skeleton should match actual hand position)
                connections.forEach(([startIdx, endIdx]) => {
                  if (hand[startIdx] && hand[endIdx]) {
                    ctx.beginPath();
                    ctx.moveTo(hand[startIdx].x * canvas.width, hand[startIdx].y * canvas.height);
                    ctx.lineTo(hand[endIdx].x * canvas.width, hand[endIdx].y * canvas.height);
                    ctx.stroke();
                  }
                });
                
                // Draw landmarks as dots (no flip - skeleton should match actual hand position)
                hand.forEach((point, index) => {
                  if (point && point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1) {
                    ctx.beginPath();
                    ctx.arc(point.x * canvas.width, point.y * canvas.height, 3, 0, 2 * Math.PI);
                    ctx.fill();
                  }
                });
              });
              
              ctx.shadowBlur = 0;
            }
          } catch (err) {
            console.warn('Hand detection error:', err);
          }
        }
      }

      animationId = requestAnimationFrame(processFrame);
    };

    init();

    return () => {
      runningRef.current = false;
      cancelAnimationFrame(animationId);
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="webcam-tracker" style={{ position: 'relative', width: 640, height: 480 }}>
      <FPSCounter landmarks={landmarks} />
      <ModeSwitcher mode={mode} setMode={setMode} />
      {error && <div className="error">{error}</div>}
      <video ref={videoRef} width={640} height={480} style={{ display: error ? 'none' : 'block', position: 'absolute', left: 0, top: 0, zIndex: 1, borderRadius: '20px', transform: 'scaleX(-1)' }} />
          <canvas ref={canvasRef} width={640} height={480} className="hand-canvas" style={{ position: 'absolute', left: 0, top: 0, zIndex: 2, pointerEvents: 'none', transform: 'scaleX(-1)' }} />
          {mode === 'cursor' && <Playground landmarks={landmarks} />}
          {mode === 'physics' && <PhysicsPlayground landmarks={landmarks} />}
    </div>
  );
};

export default WebcamHandTracker;
