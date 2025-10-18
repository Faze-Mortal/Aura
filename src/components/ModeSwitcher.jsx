import React from 'react';

const ModeSwitcher = ({ mode, setMode }) => (
  <div className="mode-switcher" style={{position:'absolute',top:24,left:24,zIndex:1000,padding:'0.5em 1em',border:'1px solid var(--cyan)',background:'var(--light-navy)',fontWeight:600}}>
    <span style={{marginRight:'1em', color:'var(--lightest-slate)'}}>Mode:</span>
    <button onClick={() => setMode('cursor')} style={{marginRight:'0.5em',background:'transparent',color: mode==='cursor' ? 'var(--cyan)' : 'var(--lightest-slate)',border:'1px solid',borderColor: mode==='cursor' ? 'var(--cyan)' : 'var(--lightest-slate)',padding:'0.5em 1em'}}>Cursor</button>
    <button onClick={() => setMode('physics')} style={{marginRight:'0.5em',background:'transparent',color: mode==='physics' ? 'var(--cyan)' : 'var(--lightest-slate)',border:'1px solid',borderColor: mode==='physics' ? 'var(--cyan)' : 'var(--lightest-slate)',padding:'0.5em 1em'}}>Physics</button>
  {/* Music mode removed */}
  </div>
);

export default ModeSwitcher;
