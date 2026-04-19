import { createContext, useContext } from 'react';

export const AudioContext = createContext(null);

/**
 * useAudio Hook
 * -------------
 * The standard way for any component to access the Citadel's state.
 */
export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
}
