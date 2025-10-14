// Returns true if all fingers are extended (open palm)
export function isOpenPalm(landmarks) {
  if (!landmarks || landmarks.length === 0) return false;
  const hand = landmarks[0];
  // Check if all fingertips are above their PIP joints (y <)
  const fingers = [8, 12, 16, 20];
  const pips = [6, 10, 14, 18];
  for (let i = 0; i < fingers.length; i++) {
    if (!(hand[fingers[i]].y < hand[pips[i]].y)) return false;
  }
  // Thumb: tip (4) is away from palm base (2)
  const thumbTip = hand[4];
  const thumbBase = hand[2];
  if (Math.abs(thumbTip.x - thumbBase.x) < 0.1) return false;
  return true;
}
// Swipe detection with gesture history
let gestureHistory = [];
const MAX_HISTORY = 10;

export function detectSwipe(landmarks) {
  if (!landmarks || landmarks.length === 0) return null;
  
  const hand = landmarks[0];
  const indexTip = hand[8];
  
  // Add current position to history
  gestureHistory.push({ x: indexTip.x, y: indexTip.y, time: Date.now() });
  
  // Keep only recent history
  if (gestureHistory.length > MAX_HISTORY) {
    gestureHistory.shift();
  }
  
  // Need at least 7 frames for swipe detection (more stable)
  if (gestureHistory.length < 7) return null;
  
  const recent = gestureHistory.slice(-7);
  const first = recent[0];
  const last = recent[recent.length - 1];
  
  // Calculate movement with time consideration
  const deltaX = last.x - first.x;
  const deltaY = Math.abs(last.y - first.y);
  const timeDelta = last.time - first.time;
  
  // Check if it's a horizontal swipe with sufficient speed
  const horizontalMovement = Math.abs(deltaX);
  const verticalMovement = deltaY;
  const speed = horizontalMovement / (timeDelta / 1000); // pixels per second
  
  // More lenient swipe detection
  if (horizontalMovement > 0.12 && verticalMovement < 0.15 && speed > 0.1) {
    // Clear history after detecting swipe
    gestureHistory = [];
    return deltaX > 0 ? 'right' : 'left';
  }
  
  return null;
}
// Utility functions for gesture recognition

export function isPointing(landmarks) {
  // Returns true if index finger is extended and other fingers are not
  if (!landmarks || landmarks.length === 0) return false;
  const hand = landmarks[0];
  
  // Get finger tip and PIP joint positions
  const indexTip = hand[8];
  const indexPIP = hand[6];
  const middleTip = hand[12];
  const middlePIP = hand[10];
  const ringTip = hand[16];
  const ringPIP = hand[14];
  const pinkyTip = hand[20];
  const pinkyPIP = hand[18];
  
  // Calculate distances for more stable detection - more lenient thresholds
  const indexExtended = indexTip.y < indexPIP.y - 0.01; // Index finger extended with smaller margin
  const middleCurled = middleTip.y > middlePIP.y; // Middle finger curled
  const ringCurled = ringTip.y > ringPIP.y; // Ring finger curled
  const pinkyCurled = pinkyTip.y > pinkyPIP.y; // Pinky curled
  
  // Thumb should not be extended (to distinguish from open palm)
  const thumbTip = hand[4];
  const thumbIP = hand[3];
  const thumbCurled = thumbTip.y > thumbIP.y;
  
  return indexExtended && middleCurled && ringCurled && pinkyCurled && thumbCurled;
}

export function isPinching(landmarks) {
  // Returns true if thumb tip and index tip are close together
  if (!landmarks || landmarks.length === 0) return false;
  const hand = landmarks[0];
  const thumbTip = hand[4];
  const indexTip = hand[8];
  const dx = thumbTip.x - indexTip.x;
  const dy = thumbTip.y - indexTip.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  // Very lenient pinch detection for better stability
  return distance < 0.12;
}
