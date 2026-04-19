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
   * Modern browsers block audio from playing automatically 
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
   * Detects which page user is on and selects the appropriate MP3 file.
   * Home = Main Title, Characters = Stark, Houses = Lannister, Books/Dragons = Targaryen.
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
    } else if (path.startsWith('/dragons') || path.includes('/detail/dragons')) {
      newTrack = '/audio/dragons.mp3';
    }

    if (newTrack !== currentTrack) {
      if (audioRef.current && isPlaying) {
        /* --- FADE OUT LOGIC --- 
           When switching tracks, I gradually reduce volume from 1.0 to 0.0 over 500ms.
           This prevents jarring audio cuts. Once faded, I swap the audio source.
        */
        let volume = isMuted ? 0 : 1;
        const fadeOut = setInterval(() => {
          if (volume > 0.1) {
            volume -= 0.1;
            audioRef.current.volume = volume;
          } else {
            clearInterval(fadeOut);
            // Once faded out, I officially change the source URL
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
   * Actually controls the HTML5 <audio> element's play/pause methods.
   * Uses promises to catch browser autoplay errors gracefully.
   */
  useEffect(() => {
    if (audioRef.current && currentTrack && hasInteracted) {
      if (isPlaying) {
        // If the source has changed, I reload the element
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
   * Immediately updates audio element volume when user clicks mute/unmute.
   * Ensures state and actual audio stay in sync.
   */
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : 1;
    }
  }, [isMuted]);

  /* The <audio> tag is completely hidden (display:none). All controls are in the Navbar,
     this is just the actual playback engine underneath. */
  return (
    <audio
      ref={audioRef}
      loop
      onPlay={() => setIsPlaying(true)}
      onPause={() => setIsPlaying(false)}
      style={{ display: 'none' }} />
  );
}

export default AudioController;