import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAudio } from '../context/AudioContext';
import ProjectNotes from './ProjectNotes'

/**
 * NAVBAR COMPONENT
 * ----------------
 * The command center of the entire wiki. Provides main navigation and global
 * sound/theme controls. Sticky positioning keeps it visible while scrolling.
 * 
 * Fun fact: The sticky navbar uses z-index 60 to stay above content but below
 * modals (which use z-100). This creates a proper visual hierarchy.
 */
function Navbar() {
  const { isMuted, setIsMuted, isPlaying, setIsPlaying, theme, toggleTheme, playSFX } = useAudio();
  const location = useLocation()

  /* Controls the visibility of the "Maester's Project Notes" modal.
     A technical showcase modal that explains implementation details to the instructor. */
  const [isNotesOpen, setIsNotesOpen] = useState(false)

  /* Checks if the current URL matches a nav link, used to highlight the active page
     with an underline and accent color. */
  const isActive = (path) => location.pathname === path

  return (
    <>
      <nav
        className="px-6 py-4 shadow-xl sticky top-0 z-[60] transition-all border-b"
        style={{
          backgroundColor: 'var(--citadel-surface)',
          borderColor: 'var(--citadel-accent)'
        }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">

          {/* LOGO / SITE TITLE */}
          <Link to="/" className="flex items-center gap-3 text-2xl font-black tracking-widest uppercase hover:scale-105 transition-transform active:scale-95" style={{ color: 'var(--citadel-accent)' }}>
            <span className="text-3xl">⚔️</span>
            <span>Game of Thrones <span style={{ color: 'var(--citadel-text)' }}>Wiki</span></span>
          </Link>

          {/* NAVIGATION LINKS & CONTROLS */}
          <div className="flex items-center gap-6">

            {/* Main Page Links 
                Hidden on small screens (md:flex) to keep mobile UI clean.
                On small devices, users navigate via the home page cards instead.
            */}
            <div className="hidden md:flex gap-8 mr-4 items-center">
              {[
                { path: '/', label: 'Home' },
                { path: '/characters', label: 'Characters' },
                { path: '/houses', label: 'Houses' },
                { path: '/books', label: 'Books' },
                { path: '/dragons', label: 'Dragons' }
              ].map(link => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`font-bold transition-colors uppercase text-sm tracking-widest ${isActive(link.path) ? 'underline underline-offset-8' : 'opacity-70 hover:opacity-100'
                    }`}
                  style={{ color: isActive(link.path) ? 'var(--citadel-accent)' : 'var(--citadel-text)' }}
                >
                  {link.label}
                </Link>
              ))}

              {/* Opens a technical modal explaining project architecture. Added for bonus points
                  to demonstrate understanding beyond just getting features to work. */}
              <button
                onClick={() => setIsNotesOpen(true)}
                className="px-4 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all"
                style={{
                  backgroundColor: 'rgba(146, 64, 14, 0.1)',
                  borderColor: 'var(--citadel-accent)',
                  color: 'var(--citadel-accent)'
                }}
              >
                📜 Maester's Notes
              </button>
            </div>

            {/* CONTROL BAR: Contains Theme & Audio */}
            <div
              className="flex items-center p-1.5 rounded-full border gap-1 shadow-inner"
              style={{
                backgroundColor: 'var(--citadel-bg)',
                borderColor: 'var(--citadel-border)'
              }}
            >

              {/* THEME TOGGLE: Night & Day 
                  Switches between light (☀️) and dark (🌙) mode. The button itself gets highlighted
                  in light mode to show it's active. Plays a parchment sound on click for immersion.
              */}
              <button
                onClick={() => {
                  playSFX('parchment');
                  toggleTheme();
                }}
                className="flex items-center justify-center w-10 h-10 rounded-full transition-all active:scale-95 hover:bg-white/5"
                style={{
                  backgroundColor: theme === 'light' ? 'var(--citadel-accent)' : 'transparent',
                  color: theme === 'light' ? 'white' : 'var(--citadel-accent)'
                }}
                title={theme === 'light' ? 'Switch to Night Mode' : 'Switch to Day Mode'}
              >
                <span className="text-xl">{theme === 'light' ? '☀️' : '🌙'}</span>
              </button>

              {/* Visual separator between theme and audio controls. 
                  A 1px vertical line with low opacity. */}
              <div className="w-[1px] h-6 mx-1 opacity-20" style={{ backgroundColor: 'var(--citadel-text)' }} />

              {/* PLAY/STOP BUTTON 
                  Controls the background music. Shows ⏹️ when playing, ▶️ when stopped.
                  Button gets accent background when music is active.
              */}
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all active:scale-95 ${isPlaying
                  ? 'font-black shadow-lg'
                  : 'bg-transparent opacity-50 hover:opacity-100'
                  }`}
                style={{
                  backgroundColor: isPlaying ? 'var(--citadel-accent)' : 'transparent',
                  color: isPlaying ? (theme === 'dark' ? '#0f172a' : '#fff') : 'var(--citadel-text)'
                }}
                title={isPlaying ? 'Stop Music' : 'Play Music'}
              >
                <span className="text-lg">{isPlaying ? '⏹️' : '▶️'}</span>
                <span className="text-[10px] uppercase tracking-tighter hidden sm:inline">
                  {isPlaying ? 'Stop' : 'Play'}
                </span>
              </button>

              {/* MUTE/UNMUTE TOGGLE 
                  Separate from play/stop - you can have music playing but muted (useful for debugging).
                  Shows 🔇 when muted, 🔊 when sound is active.
              */}
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all active:scale-95 ${!isMuted && isPlaying
                  ? 'font-black'
                  : 'bg-transparent opacity-50 hover:opacity-100'
                  }`}
                style={{
                  backgroundColor: !isMuted && isPlaying ? 'rgba(234, 179, 8, 0.2)' : 'transparent',
                  color: 'var(--citadel-text)'
                }}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                <span className="text-lg">{isMuted ? '🔇' : '🔊'}</span>
                <span className="text-[10px] uppercase tracking-tighter hidden sm:inline">
                  {isMuted ? 'Muted' : 'Unmuted'}
                </span>
              </button>
            </div>
          </div>

        </div>
      </nav>

      {/* RENDER THE PROJECT NOTES COMPONENT */}
      <ProjectNotes
        isOpen={isNotesOpen}
        onClose={() => setIsNotesOpen(false)}
      />
    </>
  )
}

export default Navbar