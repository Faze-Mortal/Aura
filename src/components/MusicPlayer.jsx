import React, { useEffect, useRef, useState } from 'react';
import { isPinching } from '../utils/gestureUtils';

const WIDTH = 640;
const HEIGHT = 480;

// Royalty-free samples (Pixabay)
const tracks = [
  { id: 1, name: 'Circuit Drift', src: 'https://cdn.pixabay.com/download/audio/2021/12/14/audio_0dd1b6931b.mp3?filename=circuit-drift-12671.mp3' },
  { id: 2, name: 'Future Bass', src: 'https://cdn.pixabay.com/download/audio/2021/11/18/audio_62f563d7cf.mp3?filename=future-bass-beat-12604.mp3' },
  { id: 3, name: 'Tech Pulse', src: 'https://cdn.pixabay.com/download/audio/2022/01/19/audio_9e1739f2c8.mp3?filename=tech-pulse-19069.mp3' },
];

const MusicPlayer = ({ landmarks }) => {
  const containerRef = useRef(null);
  const playBtnRef = useRef(null);
  const volRef = useRef(null);
  const trackBtnRefs = useRef([]);
  const audioRef = useRef(null);
  const lastPinch = useRef(false);
  const [enabled, setEnabled] = useState(false); // user activation for audio policy
  const [currentIdx, setCurrentIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [hovered, setHovered] = useState({ play: false, vol: false, track: -1 });
  const [showTips, setShowTips] = useState(() => {
    try {
      return sessionStorage.getItem('aura_music_tips') !== 'dismissed';
    } catch {
      return true;
    }
  });

  // Create audio element once
  useEffect(() => {
    const a = new Audio();
    a.loop = true;
    a.preload = 'auto';
    a.volume = volume;
    audioRef.current = a;
    return () => { a.pause(); a.src = ''; };
  }, []);

  // Update src when track changes
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.src = tracks[currentIdx].src;
    if (enabled && playing) {
      a.play().catch(() => {});
    }
  }, [currentIdx]);

  // Sync volume
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  // Play/pause when state changes and user enabled
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    if (!enabled) return;
    if (playing) {
      a.play().catch(() => {});
    } else {
      a.pause();
    }
  }, [playing, enabled]);

  const onEnableClick = async () => {
    try {
      setEnabled(true);
      // Prime audio
      await audioRef.current.play();
      audioRef.current.pause();
    } catch (e) {
      // user will need to click play
    }
  };

  // Hand interaction loop via landmarks
  useEffect(() => {
    const lms = landmarks;
    if (!lms || lms.length === 0) return;
    const hand = lms[0].map(pt => ({ ...pt, x: 1 - pt.x })); // mirror x
    const thumb = hand[4];
    const index = hand[8];
    const cx = ((thumb.x + index.x) / 2) * WIDTH;
    const cy = ((thumb.y + index.y) / 2) * HEIGHT;

    const pinch = isPinching(lms);

    // Map DOM rects to canvas coords
    const cont = containerRef.current;
    if (!cont) return;
    const contRect = cont.getBoundingClientRect();
    const scaleX = WIDTH / contRect.width;
    const scaleY = HEIGHT / contRect.height;

    const within = (el) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const left = (r.left - contRect.left) * scaleX - 4;
      const right = (r.right - contRect.left) * scaleX + 4;
      const top = (r.top - contRect.top) * scaleY - 4;
      const bottom = (r.bottom - contRect.top) * scaleY + 4;
      return cx >= left && cx <= right && cy >= top && cy <= bottom;
    };

    const overPlay = within(playBtnRef.current);
    const overVol = within(volRef.current);
    let overTrack = -1;
    for (let i = 0; i < trackBtnRefs.current.length; i++) {
      if (within(trackBtnRefs.current[i])) { overTrack = i; break; }
    }

    // Hover state (only set on change)
    setHovered(prev => {
      if (prev.play === overPlay && prev.vol === overVol && prev.track === overTrack) return prev;
      return { play: overPlay, vol: overVol, track: overTrack };
    });

    // Actions on pinch edge
    if (pinch && !lastPinch.current) {
      if (overPlay) {
        if (!enabled) {
          // Cannot auto-play without user gesture, request enable
        } else {
          setPlaying(p => !p);
        }
      } else if (overTrack !== -1) {
        setCurrentIdx(overTrack);
      }
    }

    // While pinching over volume slider, set volume based on Y position
    if (pinch && overVol) {
      // Volume slider is vertical; bottom = 0, top = 1
      const r = volRef.current.getBoundingClientRect();
      const top = (r.top - contRect.top) * scaleY;
      const bottom = (r.bottom - contRect.top) * scaleY;
      const clamped = Math.max(top, Math.min(bottom, cy));
      const t = 1 - (clamped - top) / (bottom - top);
      const v = Math.max(0, Math.min(1, t));
      if (Math.abs(v - volume) > 0.02) setVolume(v);
    }

    lastPinch.current = pinch;
  }, [landmarks]);

  // Mouse click fallbacks
  const togglePlay = () => setPlaying(p => !p);
  const selectTrack = (i) => setCurrentIdx(i);

  const onVolumeClick = (e) => {
    const cont = containerRef.current;
    const r = volRef.current.getBoundingClientRect();
    const cr = cont.getBoundingClientRect();
    const y = e.clientY - r.top;
    const t = 1 - y / r.height;
    setVolume(Math.max(0, Math.min(1, t)));
  };

  return (
    <div ref={containerRef} style={{ position: 'absolute', left: 0, top: 0, width: WIDTH, height: HEIGHT, zIndex: 20 }}>
      {/* Tips overlay */}
      {showTips && (
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,25,47,0.92)', border: '1px solid var(--cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
          <div style={{ maxWidth: 520, padding: '1rem 1.25rem', background: 'var(--light-navy)', border: '1px solid var(--cyan)' }}>
            <h2 style={{ margin: 0, marginBottom: 8, color: 'var(--cyan)', letterSpacing: '1px' }}>MUSIC CONTROLS</h2>
            <ul style={{ margin: 0, paddingLeft: 16, color: 'var(--lightest-slate)', lineHeight: 1.6 }}>
              <li>Pinch over PLAY to toggle play/pause</li>
              <li>Pinch over a TRACK button to select it</li>
              <li>Pinch and move on VOL slider to adjust volume</li>
              <li>Click "Enable Audio" once to allow playback</li>
            </ul>
            <div style={{ marginTop: 12, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button
                onClick={() => { setShowTips(false); try { sessionStorage.setItem('aura_music_tips', 'dismissed'); } catch {} }}
                style={{ background: 'transparent', border: '1px solid var(--cyan)', color: 'var(--cyan)', padding: '0.4rem 0.9rem', cursor: 'pointer' }}
              >
                GOT IT
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Track selector panel */}
      <div style={{ position: 'absolute', top: 16, left: 16, background: 'var(--light-navy)', border: '1px solid var(--cyan)', padding: '0.5rem 0.75rem' }}>
        <div style={{ color: 'var(--lightest-slate)', marginBottom: 8 }}>TRACKS</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {tracks.map((t, i) => (
            <button
              key={t.id}
              ref={el => (trackBtnRefs.current[i] = el)}
              onClick={() => selectTrack(i)}
              style={{
                background: 'transparent',
                border: '1px solid',
                borderColor: i === currentIdx || hovered.track === i ? 'var(--cyan)' : 'var(--lightest-slate)',
                color: i === currentIdx || hovered.track === i ? 'var(--cyan)' : 'var(--lightest-slate)',
                padding: '0.35rem 0.6rem',
                fontFamily: 'var(--font-mono)',
                cursor: 'pointer',
              }}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>

      {/* Play/Pause */}
      <button
        ref={playBtnRef}
        onClick={togglePlay}
        style={{ position: 'absolute', left: 16, bottom: 16, background: 'transparent', border: '1px solid', borderColor: hovered.play ? 'var(--cyan)' : 'var(--lightest-slate)', color: hovered.play ? 'var(--cyan)' : 'var(--lightest-slate)', padding: '0.5rem 1rem', cursor: 'pointer' }}
      >
        {playing ? 'PAUSE' : 'PLAY'}
      </button>

      {/* Volume slider */}
      <div style={{ position: 'absolute', right: 16, bottom: 16, display: 'flex', alignItems: 'flex-end', gap: 8 }}>
        <div style={{ color: 'var(--lightest-slate)' }}>VOL</div>
        <div
          ref={volRef}
          onMouseDown={onVolumeClick}
          onMouseMove={(e) => e.buttons === 1 && onVolumeClick(e)}
          style={{ position: 'relative', width: 14, height: 120, border: '1px solid', borderColor: hovered.vol ? 'var(--cyan)' : 'var(--lightest-slate)', background: 'var(--light-navy)', cursor: 'ns-resize' }}
        >
          <div style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: `${Math.round(volume * 100)}%`, background: 'var(--cyan)' }} />
        </div>
      </div>

      {!enabled && (
        <button onClick={onEnableClick} style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', background: 'transparent', border: '1px solid var(--cyan)', color: 'var(--cyan)', padding: '0.75rem 1.25rem', cursor: 'pointer' }}>
          Enable Audio
        </button>
      )}

      {/* Help button to reopen tips */}
      {!showTips && (
        <button onClick={() => setShowTips(true)} style={{ position: 'absolute', top: 16, right: 16, background: 'transparent', border: '1px solid var(--lightest-slate)', color: 'var(--lightest-slate)', padding: '0.35rem 0.7rem', cursor: 'pointer' }}>
          HELP
        </button>
      )}
    </div>
  );
};

export default MusicPlayer;
