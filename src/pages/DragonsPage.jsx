import React, { useState, useEffect } from 'react';
import { getDragons } from '../services/api';
import { useAudio } from '../context/AudioContext';

/**
 * THE DRAGON'S CHRONICLE (DRAGONSPAGE.JSX)
 * -----------------------------------------
 * This is arguably the most specialized wing of the Citadel. 
 * While the "An API of Ice and Fire" is a vast library of Houses and Men, 
 * it notoriously lacks records of the Great Beasts. 
 * 
 * To solve this, I developed a "Hybrid Data Architecture":
 * 1. Primary Data: Fetched from the external API (Characters/Houses/Books).
 * 2. Hand-Crafted Lore: Managed via local static chronicles for Dragons.
 * 
 * Technical Result: A seamless user experience where the custom data feels 
 * just as "official" as the API data.
 */
function DragonsPage() {
  /* --- STATE CHRONICLES --- */

  /* dragons: Stores our curated list of legendary beasts. 
     Though this is local data, we treat it like an API result to ensure 
     the component logic stays clean and reusable. */
  const [dragons, setDragons] = useState([]);

  /* loading: Manages the transition from "Searching the Archives" to "Ready".
     Even with local data, a quick loading state makes the UI feel like it's 
     actually "fetching" information from a deep database. */
  const [loading, setLoading] = useState(true);

  // Accessing the Citadel's global audio context for atmospheric sounds.
  const { playSFX } = useAudio();

  /* 
   * [1] THE GATHERING OF FIRE
   * -------------------------
   * This effect runs once when the component mounts.
   * It talks to our API service layer to pull the dragon lore into memory.
   */
  useEffect(() => {
    /* I route my static data through the API service (getDragons)
       so that if I ever find a "Dragon API" in the future, I only
       need to change one line of code in the service layer. */
    getDragons().then(data => {
      setDragons(data);
      setLoading(false);
    });
  }, []);

  /* 
   * LOADING VIEW (THE WAITING RAVEN)
   * --------------------------------
   * While the data is being parsed, we show a spinning gear icon.
   * This matches the loading aesthetic of the rest of the wiki.
   */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin text-4xl" style={{ color: 'var(--citadel-accent)' }}>⚙️</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 animate-fade-in">

      {/* 
        PAGE HEADER SECTION
        --------------------
        A grand, centered title to set the stage for the legendary creatures.
        Uses the --citadel-accent color to draw the user's eye immediately.
      */}
      <div className="mb-16 text-center">
        <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-4" style={{ color: 'var(--citadel-accent)' }}>
          The Dragon's <span style={{ color: 'var(--citadel-text)' }}>Chronicle</span>
        </h1>
        <p className="max-w-2xl mx-auto opacity-70 italic font-serif text-lg" style={{ color: 'var(--citadel-text)' }}>
          "Fire and Blood. They are the living shadows of Old Valyria, the ultimate power that forged the Iron Throne."
        </p>
      </div>

      {/* 
        DRAGONS GRID (THE GREAT MUSTER)
        -------------------------------
        I use a responsive grid to display the dragon cards.
        md:grid-cols-2 for tablets, lg:grid-cols-3 for large screens.
      */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {dragons.map(dragon => (
          /* 
             DRAGON CARD
             -----------
             Each card uses 'group' for collective hover effects.
             On hover, the card lifts slightly (-translate-y-2) to feel interactive.
          */
          <div
            key={dragon.id}
            className="group relative border rounded-3xl p-8 transition-all hover:-translate-y-2 overflow-hidden shadow-xl"
            onMouseEnter={() => playSFX('parchment')} // Sound of ancient paper rustling
            style={{
              backgroundColor: 'var(--citadel-surface)',
              borderColor: 'var(--citadel-border)',
              boxShadow: 'var(--citadel-shadow)'
            }}
          >
            {/* 
              DECORATIVE BACKGROUND ELEMENTS
              ------------------------------
              A giant, semi-transparent emoji icon sits behind the text.
              This visual flourish adds flavor without distracting from the lore. 
            */}
            <div className="absolute -right-8 -bottom-8 text-9xl opacity-[0.03] group-hover:scale-110 transition-transform grayscale">
              {dragon.icon}
            </div>

            <div className="relative z-10">
              {/* CARD TOP BAR: Icon and Status Badge */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-4xl">{dragon.icon}</span>
                <span
                  className="text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1 rounded-full border"
                  style={{
                    borderColor: 'var(--citadel-accent)',
                    color: 'var(--citadel-accent)',
                    backgroundColor: 'rgba(146, 64, 14, 0.1)'
                  }}
                >
                  {dragon.status}
                </span>
              </div>

              {/* DRAGON IDENTITY */}
              <h2 className="text-3xl font-black mb-1 uppercase tracking-tight" style={{ color: 'var(--citadel-text)' }}>
                {dragon.name}
              </h2>
              <div className="text-xs uppercase font-bold tracking-widest mb-6" style={{ color: 'var(--citadel-accent)' }}>
                {dragon.house} Alliance
              </div>

              {/* DATA POINTS (THE LINEAGE) 
                  We structure this content with block labels for readability. 
              */}
              <div className="space-y-4 text-sm opacity-80 leading-relaxed" style={{ color: 'var(--citadel-text)' }}>
                <p>
                  <span className="font-bold opacity-50 uppercase text-[10px] tracking-widest block mb-1">Current/Last Rider</span>
                  {dragon.rider}
                </p>
                <p>
                  <span className="font-bold opacity-50 uppercase text-[10px] tracking-widest block mb-1">Origin</span>
                  {dragon.born}
                </p>
                {/* 
                   HISTORICAL DESCRIPTION 
                   ----------------------
                   Indented with a border to signify it is a "Chronicle" entry.
                   Uses a serif font for that ancient book feel.
                */}
                <div className="pt-4 border-t" style={{ borderColor: 'var(--citadel-border)' }}>
                  <p className="italic font-serif">
                    {dragon.description}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 
        CITADEL ANIMATION SUITE
        ------------------------
        I added these custom CSS keyframes to mimic the smooth, premium feel 
        of the HBO intro sequences. The page content floats into place.
      */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
      `}</style>

      {/* 
        MAESTER'S ARCHIVE NOTE (INTERNAL ONLY)
        --------------------------------------
        Fun Fact: In the archives of the API of Ice and Fire, dragons are treated as characters, 
        but their attributes are sparse. By building this custom chronicle, I have ensured 
        that the greatest beasts of Westeros receive the detailed recognition they deserve in the code.
      */}
    </div>
  );
}

export default DragonsPage;