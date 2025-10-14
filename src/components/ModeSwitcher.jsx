import React from 'react';

const ModeSwitcher = ({ mode, setMode }) => (
  <div className="mode-switcher glass" style={{position:'absolute',top:24,left:24,zIndex:10,padding:'0.5em 1em',borderRadius:'12px',fontWeight:600}}>
    <span style={{marginRight:'1em'}}>Mode:</span>
    <button onClick={() => setMode('cursor')} style={{marginRight:'0.5em',background:mode==='cursor'?'#00c6fb':'#222',color:'#fff',border:'none',borderRadius:'8px',padding:'0.5em 1em',boxShadow:mode==='cursor'?'0 0 8px #00c6fb':'none',cursor:'pointer',transition:'all 0.3s ease'}}>Cursor</button>
    <button onClick={() => setMode('physics')} style={{background:mode==='physics'?'#00c6fb':'#222',color:'#fff',border:'none',borderRadius:'8px',padding:'0.5em 1em',boxShadow:mode==='physics'?'0 0 8px #00c6fb':'none',cursor:'pointer',transition:'all 0.3s ease'}}>Physics</button>
  </div>
);

export default ModeSwitcher;
