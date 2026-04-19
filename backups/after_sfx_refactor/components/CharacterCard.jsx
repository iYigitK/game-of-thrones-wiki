import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchNameFromUrl } from '../services/api';
import { useAudio } from '../context/AudioContext';

/**
 * CHARACTER CARD COMPONENT
 * ------------------------
 * A reusable UI card used in the Characters list. 
 * It's responsible for showing a concise summary of a character's life.
 */
function CharacterCard({ character }) {
  const { playSFX } = useAudio();
  const [fatherName, setFatherName] = useState(null);
  const [motherName, setMotherName] = useState(null);

  /* 
   * [1] ASYNC PARENT RESOLUTION
   * ---------------------------
   * This effect trigger on mount. It checks if the character has parent URLs 
   * and uses the API service to translate those URLs into names.
   */
  useEffect(() => {
    let isMounted = true; // Cleanup flag to prevent memory leaks

    async function resolveParents() {
      // Fetch Father Name if URL exists
      if (character.father) {
        const name = await fetchNameFromUrl(character.father);
        if (isMounted) setFatherName(name);
      }
      // Fetch Mother Name if URL exists
      if (character.mother) {
        const name = await fetchNameFromUrl(character.mother);
        if (isMounted) setMotherName(name);
      }
    }

    resolveParents();
    return () => { isMounted = false; };
  }, [character.father, character.mother]);

  /* Helper to get the numeric ID from the REST URL */
  const getId = (url) => url.split('/').pop();

  return (
    <Link
      to={`/detail/characters/${getId(character.url)}`}
      onMouseEnter={() => playSFX('sword')}
      className="group block h-full"
    >
      <div 
        className="backdrop-blur-md border rounded-2xl p-6 h-full transition-all hover:-translate-y-2 flex flex-col relative overflow-hidden shadow-lg"
        style={{ 
          backgroundColor: 'var(--citadel-surface)', 
          borderColor: 'var(--citadel-border)',
          boxShadow: 'var(--citadel-shadow)'
        }}
      >
        
        {/* CARD HEADER: Display the Name with highlight effect on hover */}
        <h3 
          className="text-xl font-bold group-hover:opacity-80 transition-colors mb-4 line-clamp-2 leading-tight"
          style={{ color: 'var(--citadel-text)' }}
        >
          {character.name}
        </h3>

        {/* CARD BODY: Basic biological stats */}
        <div className="flex-grow space-y-4">
          <div className="space-y-2">
            {character.gender && (
              <div className="flex items-center gap-3 text-sm" style={{ color: 'var(--citadel-text-muted)' }}>
                <span className="opacity-60 grayscale group-hover:grayscale-0 transition-all text-xs">👤</span>
                <span className="font-medium">{character.gender}</span>
              </div>
            )}
            {character.culture && (
              <div className="flex items-center gap-3 text-sm" style={{ color: 'var(--citadel-text-muted)' }}>
                <span className="opacity-60 grayscale group-hover:grayscale-0 transition-all text-xs">🏰</span>
                <span className="font-medium">{character.culture}</span>
              </div>
            )}
          </div>

          {/* PARENTS SECTION: Displays previously resolved names */}
          {(fatherName || motherName) && (
            <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--citadel-border)' }}>
              <p className="text-[10px] uppercase font-black tracking-widest" style={{ color: 'var(--citadel-accent)' }}>Lineage</p>
              {fatherName && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="opacity-50" style={{ color: 'var(--citadel-text)' }}>Father:</span>
                  <span className="font-bold" style={{ color: 'var(--citadel-text)' }}>{fatherName}</span>
                </div>
              )}
              {motherName && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="opacity-50" style={{ color: 'var(--citadel-text)' }}>Mother:</span>
                  <span className="font-bold" style={{ color: 'var(--citadel-text)' }}>{motherName}</span>
                </div>
              )}
            </div>
          )}

          {/* BIRTH RECORD: Font-serif for a more historical/manuscript feel */}
          {character.born && (
            <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--citadel-border)' }}>
              <p className="text-[10px] uppercase font-black tracking-widest mb-1" style={{ color: 'var(--citadel-accent)' }}>Born</p>
              <p className="text-sm font-serif italic line-clamp-1 opacity-70" style={{ color: 'var(--citadel-text)' }}>{character.born}</p>
            </div>
          )}
        </div>

        {/* ALIAS DECORATION: Shown at the bottom right */}
        {character.aliases?.[0] && character.aliases[0] !== "" && (
          <div className="mt-6 text-sm font-serif italic text-right line-clamp-1 opacity-60" style={{ color: 'var(--citadel-accent)' }}>
            ~ {character.aliases[0]}
          </div>
        )}
        
        {/* DECOR: Visual background glow for the "Premium" feel */}
        <div 
          className="absolute -bottom-10 -right-10 w-24 h-24 rounded-full blur-3xl transition-all" 
          style={{ backgroundColor: 'var(--citadel-accent)', opacity: '0.05' }}
        />
      </div>
    </Link>
  );
}

export default CharacterCard;
