import React, { useState } from 'react';

const Onboarding = ({ onStart }) => {
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleStart = () => {
    setShowModal(true);
  };

  const handleAllow = async () => {
    setIsLoading(true);
    try {
      // Test webcam access before proceeding
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      // Stop the test stream
      stream.getTracks().forEach(track => track.stop());
      setShowModal(false);
      setIsLoading(false);
      onStart();
    } catch (error) {
      setIsLoading(false);
      console.error('Webcam access denied:', error);
      // Could add error handling UI here
    }
  };

  return (
    <div className="onboarding">
      <div className="hero-content">
        <h1 style={{color:'var(--cyan)', letterSpacing:'1px'}}>PROJECT AURA</h1>
        <p className="tagline" style={{color:'var(--lightest-slate)'}}>Control the web with your hands</p>
        <p className="description">
          Experience the future of human-computer interaction. 
          Use natural hand gestures to control interactive elements in real-time.
        </p>
        <div className="features">
          <div className="feature">[01] Real-time hand tracking</div>
          <div className="feature">[02] Point and pinch gestures</div>
          <div className="feature">[03] Physics playground</div>
          <div className="feature">[04] 100% client-side</div>
        </div>
        <button className="cta" onClick={handleStart} style={{background:'transparent', border:'1px solid var(--lightest-slate)', color:'var(--lightest-slate)'}}>Start Experience</button>
      </div>
      
      {showModal && (
        <div className="modal">
          <div className="modal-content" style={{border:'1px solid var(--cyan)'}}>
            <h2 style={{color:'var(--cyan)'}}>Webcam Access Required</h2>
            <p>
              To begin, Aura needs access to your webcam for real-time hand tracking. 
              <strong> Your data stays on your device</strong> - nothing is sent anywhere.
            </p>
            <div className="permission-info">
              <div className="info-item">[A] Privacy-first: All processing happens locally</div>
              <div className="info-item">[B] Real-time: Powered by MediaPipe and TensorFlow.js</div>
              <div className="info-item">[C] Gesture control: Point, pinch, and swipe naturally</div>
            </div>
            <button 
              className="allow" 
              onClick={handleAllow}
              disabled={isLoading}
              style={{background:'transparent', border:'1px solid var(--cyan)', color:'var(--cyan)'}}
            >
              {isLoading ? 'Initializing...' : 'Allow Webcam Access'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Onboarding;
