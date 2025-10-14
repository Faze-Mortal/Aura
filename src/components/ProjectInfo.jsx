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
  <div className="project-info glass" style={{position: 'absolute', bottom: 24, right: 24, padding: '1em 2em', borderRadius: '16px', background: 'rgba(255,255,255,0.08)', color: '#fff', boxShadow: '0 4px 24px #00c6fb', fontSize: '1rem', zIndex: 10}}>
    <div style={{marginBottom: '0.5em'}}>
      <strong>Project Aura</strong> &mdash; <a href="https://github.com/aumle/Aura" target="_blank" rel="noopener noreferrer" style={{color:'#00c6fb', textDecoration:'underline'}}>GitHub</a>
    </div>
    <div>
      <strong>Tech:</strong> {techList.join(', ')}
    </div>
  </div>
);

export default ProjectInfo;
