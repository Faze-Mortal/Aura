import React from 'react';

const techList = [
  'React',
  'Vite',
  'TensorFlow.js',
  'MediaPipe Hands',
  'Glassmorphism UI',
  'Client-side only'
];

const ProjectInfo = () => (
  <div className="project-info" style={{position: 'absolute', bottom: 24, right: 24, padding: '1em 1.25em', border: '1px solid var(--cyan)', background: 'var(--light-navy)', color: 'var(--lightest-slate)', fontSize: '0.95rem', zIndex: 10}}>
    <div style={{marginBottom: '0.5em', color:'var(--lightest-slate)'}}>
      <strong style={{color:'var(--cyan)'}}>Project Aura</strong> — <a href="https://github.com/aumle/Aura" target="_blank" rel="noopener noreferrer">GitHub</a>
    </div>
    <div style={{color:'var(--light-slate)'}}>
      <strong style={{color:'var(--lightest-slate)'}}>Tech:</strong> {techList.join(', ')}
    </div>
  </div>
);

export default ProjectInfo;
