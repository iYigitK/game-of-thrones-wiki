import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAudio } from '../context/AudioContext';

/**
 * AUDIO CONTROLLER COMPONENT
 * --------------------------
 * This component acts as the "Maester of Melodies."
 * It manages the global background music, ensuring that different 
 * areas of the app have unique atmospheric sounds.
 */
function AudioController() {
  const { isMuted, isPlaying, setIsPlaying } = useAudio();
  const location = useLocation(); // React Router hook to detect URL changes
  const audioRef = useRef(null); // Reference to the hidden <audio> element
  
  // Track states
  const [currentTrack, setCurrentTrack] = useState('');
  const [hasInteracted, setHasInteracted] = useState(false);

  /* 
   * [1] USER INTERACTION LISTENER
   * -----------------------------
   * Modern browsers (Chrome/Safari) block audio from playing automatically 
   * unless the user clicks something first.
   * This effect waits for the first click anywhere on the page to "unlock" audio.
   */
  useEffect(() => {
    const handleInteraction = () => {
      if (!hasInteracted) {
        setHasInteracted(true);
      }
    };

    window.addEventListener('click', handleInteraction);
    return () => window.removeEventListener('click', handleInteraction);
  }, [hasInteracted]);

  /* 
   * [2] ROUTE-BASED TRACK SWITCHING
   * -------------------------------
   * Depending on which page the user is on, we switch the MP3 file.
   * I've also implemented a "FADE OUT" logic so the transition isn't jarring.
   */
  useEffect(() => {
    const path = location.pathname;
    let newTrack = '/audio/main.mp3';

    // Logic to select track based on URL path
    if (path.startsWith('/characters') || path.includes('/detail/characters')) {
      newTrack = '/audio/characters.mp3';
    } else if (path.startsWith('/houses') || path.includes('/detail/houses')) {
      newTrack = '/audio/houses.mp3';
    } else if (path.startsWith('/books') || path.includes('/detail/books')) {
      newTrack = '/audio/books.mp3';
    }

    if (newTrack !== currentTrack) {
      if (audioRef.current && isPlaying) {
        /* --- FADE OUT LOGIC --- */
        let volume = isMuted ? 0 : 1;
        const fadeOut = setInterval(() => {
          if (volume > 0.1) {
            volume -= 0.1;
            audioRef.current.volume = volume;
          } else {
            clearInterval(fadeOut);
            // Once faded out, we officially change the source URL
            setCurrentTrack(newTrack);
          }
        }, 50);
      } else {
        // Instant switch if music isn't playing
        setCurrentTrack(newTrack);
      }
    }
  }, [location.pathname, isPlaying, isMuted]); // currentTrack removed to avoid cascading renders


  /* 
   * [3] PLAYBACK ENGINE
   * -------------------
   * Actually manages the <audio> element's play/pause methods.
   */
  useEffect(() => {
    if (audioRef.current && currentTrack && hasInteracted) {
      if (isPlaying) {
        // If the source has changed, reload the element
        if (audioRef.current.src !== window.location.origin + currentTrack) {
          audioRef.current.src = currentTrack;
          audioRef.current.load();
        }
        
        // Use the play() promise to catch common browser errors
        audioRef.current.play().then(() => {
          // Reset volume to full (or zero if muted) after starting
          audioRef.current.volume = isMuted ? 0 : 1;
        }).catch(e => console.log("Playback error:", e));
      } else {
        // Stop the music
        audioRef.current.pause();
      }
    }
  }, [currentTrack, isPlaying, hasInteracted, isMuted]);

  /* 
   * [4] LIVE VOLUME SYNC
   * --------------------
   * Ensures the audio element's volume updates immediately when the user 
   * clicks the "Mute" toggle in the Navbar.
   */
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : 1;
    }
  }, [isMuted]);

  return (
    /* The audio element is completely hidden from the UI */
    <audio 
      ref={audioRef}
      loop 
      onPlay={() => setIsPlaying(true)}
      onPause={() => setIsPlaying(false)}
      style={{ display: 'none' }}
    />
  );
}

export default AudioController;
