import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useAudio } from '../context/AudioContext';

/**
 * NOW PLAYING COMPONENT
 * ---------------------
 * A stylish, floating widget that appears in the bottom-left corner 
 * whenever background music is active.
 * It provides visual feedback to the user that "Atmosphere Audio" is running.
 */
// Mapper for human-readable song titles
const TRACK_NAMES = {
  '/': 'Main Titles (Slowed)',
  '/characters': 'House Stark (Slowed)',
  '/houses': 'Rains of Castamere (Slowed)',
  '/books': 'The Crown of Jaehaerys (Slowed)',
  '/dragons': 'The Power of Prophecy (Slowed)'
};

/**
 * NOW PLAYING COMPONENT
 * ---------------------
 * A stylish, floating widget that appears in the bottom-left corner 
 * whenever background music is active.
 * It provides visual feedback to the user that "Atmosphere Audio" is running.
 */
function NowPlaying() {
  const { isPlaying } = useAudio();
  const location = useLocation(); // Used to detect current route

  /* 
   * [1] TRACK NAME RESOLUTION
   * --------------------------
   * This memoized value calculates which song "pretty name" to show 
   * based on the current URL.
   */
  const currentTrackName = useMemo(() => {
    const path = location.pathname;

    // Check path startsWith/includes to handle detail pages as well
    if (path.startsWith('/characters') || path.includes('/detail/characters')) return TRACK_NAMES['/characters'];
    if (path.startsWith('/houses') || path.includes('/detail/houses')) return TRACK_NAMES['/houses'];
    if (path.startsWith('/books') || path.includes('/detail/books')) return TRACK_NAMES['/books'];
    if (path.startsWith('/dragons') || path.includes('/detail/dragons')) return TRACK_NAMES['/dragons'];

    return TRACK_NAMES['/'] || 'Main Titles (Slowed)';
  }, [location.pathname]);


  // If music is paused, we hide this floating indicator
  if (!isPlaying) return null;

  return (
    <div className="fixed bottom-8 left-8 z-50 animate-slide-up">
      {/* THEMED FLOATING WIDGET */}
      <div
        className="backdrop-blur-xl border px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-4 group transition-all"
        style={{
          backgroundColor: 'var(--citadel-surface)',
          borderColor: 'var(--citadel-accent)',
          opacity: '0.9',
          boxShadow: 'var(--citadel-shadow)'
        }}
      >

        {/* ANIMATED SOUND WAVES */}
        <div className="flex items-end gap-1 h-4 w-6">
          <div className="w-1 animate-[soundWave_0.8s_ease-in-out_infinite] h-[40%]" style={{ backgroundColor: 'var(--citadel-accent)' }} />
          <div className="w-1 animate-[soundWave_1.2s_ease-in-out_infinite] h-[100%]" style={{ backgroundColor: 'var(--citadel-accent)' }} />
          <div className="w-1 animate-[soundWave_0.9s_ease-in-out_infinite] h-[60%]" style={{ backgroundColor: 'var(--citadel-accent)' }} />
        </div>

        {/* TRACK INFO TEXT */}
        <div className="flex flex-col">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] mb-0.5" style={{ color: 'var(--citadel-accent)', opacity: '0.7' }}>Now Playing</span>
          <span className="text-sm font-bold tracking-tight" style={{ color: 'var(--citadel-text)' }}>{currentTrackName}</span>
        </div>
      </div>

      {/* COMPONENT-SPECIFIC ANIMATIONS */}
      <style>{`
        /* SIMULATED EQUALIZER EFFECT */
        @keyframes soundWave {
          0%, 100% { height: 40%; }
          50% { height: 100%; }
        }
        /* SLIDE IN FROM BOTTOM EFFECT */
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slideUp 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
      `}</style>
    </div>
  );
}

export default NowPlaying;
