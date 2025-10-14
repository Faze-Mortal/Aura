
import React, { useState } from 'react';
import Onboarding from './components/Onboarding';
import WebcamHandTracker from './components/WebcamHandTracker';
import ProjectInfo from './components/ProjectInfo';

function App() {
  const [started, setStarted] = useState(false);

  return (
    <div className="aura-app">
      {!started ? (
        <Onboarding onStart={() => setStarted(true)} />
      ) : (
        <>
          <WebcamHandTracker />
          <ProjectInfo />
        </>
      )}
    </div>
  );
}

export default App;
