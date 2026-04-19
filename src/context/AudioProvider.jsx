import React, { useState, useCallback } from 'react';
import { AudioContext } from './AudioContext';

/**
 * AUDIO PROVIDER
 * --------------
 * The "Citadel Council" for global app state.
 * Manages audio playback, mute status, and the visual theme.
 */
export function AudioProvider({ children }) {
  // --- AUDIO STATE ---
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  // --- THEME STATE ---
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('got_maester_theme') || 'dark';
  });

  const toggleTheme = useCallback(() => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('got_maester_theme', next);
      return next;
    });
  }, []);

  /* 
   * SFX ENGINE
   * ----------
   * A helper to play short thematic sound effects.
   * Currently supports: 'sword'
   */
  const playSFX = useCallback((type) => {
    if (isMuted) return;

    let soundUrl = '';
    let volume = 0.4;

    if (type === 'parchment') {
      soundUrl = 'https://www.myinstants.com/media/sounds/page-flip-02.mp3';
      volume = 0.3; // Very subtle
    } else if (type === 'click') {
      soundUrl = 'https://www.soundjay.com/buttons/sounds/button-16.mp3';
      volume = 0.2;
    }

    if (soundUrl) {
      const audio = new Audio(soundUrl);
      audio.volume = volume;
      audio.play().catch(e => console.log('SFX block:', e));
    }
  }, [isMuted]);

  const value = {
    isMuted,
    setIsMuted,
    isPlaying,
    setIsPlaying,
    theme,
    toggleTheme,
    playSFX
  };

  return (
    <AudioContext.Provider value={value}>
      {children}
    </AudioContext.Provider>
  );
}
