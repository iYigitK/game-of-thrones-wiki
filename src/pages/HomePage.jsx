import React from 'react';
import { Link } from 'react-router-dom';
import { useAudio } from '../context/AudioContext';

/**
 * HOME PAGE
 * ---------
 * The landing page for the Game of Thrones Wiki.
 * I designed this to give the user an immediate sense of immersion 
 * using a high-quality background and a clear call-to-action grid.
 * 
 * It has a classic, simple, and elegant design; with the nostalgic HBO
 * intro music playing in the background. I think it's a great way to start
 * your journey in the world of Westeros. It is so nostalgic that HBO didn't
 * use in their 3rd series, aka A Knight of the Seven Kingdoms! 😡
 */
function HomePage() {
  const { playSFX } = useAudio();

  return (
    <div className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">

      {/* 
        BACKGROUND DECOR
        ----------------
        I used an absolute-positioned container to hold the background image.
        The grayscale and blur filters help the foreground text pop.
      */}

      {/* Full-screen background with the GoT castle image. Grayscale + blur keeps it subtle
          so text remains readable. The semi-transparent overlay adapts to light/dark theme. 
      */}
      <div className="absolute inset-0 z-0">
        {/* Semi-transparent overlay that adapts to theme */}
        <div
          className="absolute inset-0 z-10 transition-colors duration-500"
          style={{ backgroundColor: 'var(--citadel-bg)', opacity: '0.7' }} />
        <img
          src="/got_background.webp"
          alt="Game of Thrones Background"
          className="w-full h-full object-cover grayscale blur-sm opacity-50" />
      </div>

      <div className="relative z-20 max-w-6xl mx-auto px-6 py-16 text-center">

        {/* HERO SECTION */}
        {/* Big dramatic title with the famous GoT quote. Uses CSS variables so it adapts to
            the current theme (light/dark mode). */}
        <div className="mb-12 animate-fade-in flex flex-col items-center">
          <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter mb-4 filter drop-shadow-lg" style={{ color: 'var(--citadel-text)' }}>
            Game of Thrones <span style={{ color: 'var(--citadel-accent)' }}>WIKI</span>
          </h1>
          {/* Quote */}
          <p className="text-xl md:text-2xl font-serif max-w-2xl leading-relaxed italic text-center opacity-80" style={{ color: 'var(--citadel-text)' }}>
            "A reader lives a thousand lives before he dies... The man who never reads lives only one."
          </p>
        </div>

        {/* NAVIGATION GRID */}
        {/* Navigation grid with four cards for Characters, Houses, Books, and Dragons. 
            Each card has a hover effect and plays a sound when clicked. */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">

          {/* Characters Card */}
          {/* Three clickable cards that take you to Characters, Houses, or Books.
              Hover effects: slight lift (-translate-y-2) and scale on emoji. */}
          <Link
            to="/characters"
            onClick={() => playSFX('parchment')}
            className="group backdrop-blur-xl border rounded-2xl p-10 transition-all hover:-translate-y-2 shadow-xl"
            style={{
              backgroundColor: 'var(--citadel-surface)',
              borderColor: 'var(--citadel-border)',
              boxShadow: 'var(--citadel-shadow)'
            }}
          >
            <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">⚔️</div>
            <h2 className="text-2xl font-bold group-hover:opacity-80 transition-colors" style={{ color: 'var(--citadel-accent)' }}>Characters</h2>
            <p className="mt-4 text-sm leading-relaxed font-medium opacity-70" style={{ color: 'var(--citadel-text)' }}>Browse the warriors, lords, and commoners of Westeros.</p>
          </Link>

          {/* Houses Card */}
          <Link
            to="/houses"
            onClick={() => playSFX('parchment')}
            className="group backdrop-blur-xl border rounded-2xl p-10 transition-all hover:-translate-y-2 shadow-xl"
            style={{
              backgroundColor: 'var(--citadel-surface)',
              borderColor: 'var(--citadel-border)',
              boxShadow: 'var(--citadel-shadow)'
            }}
          >
            <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">🏰</div>
            <h2 className="text-2xl font-bold group-hover:opacity-80 transition-colors" style={{ color: 'var(--citadel-accent)' }}>Houses</h2>
            <p className="mt-4 text-sm leading-relaxed font-medium opacity-70" style={{ color: 'var(--citadel-text)' }}>Discover the noble lineages and their sworn allegiances.</p>
          </Link>

          {/* Books Card */}
          <Link
            to="/books"
            onClick={() => playSFX('parchment')}
            className="group backdrop-blur-xl border rounded-2xl p-10 transition-all hover:-translate-y-2 shadow-xl"
            style={{
              backgroundColor: 'var(--citadel-surface)',
              borderColor: 'var(--citadel-border)',
              boxShadow: 'var(--citadel-shadow)'
            }}
          >
            <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">📖</div>
            <h2 className="text-2xl font-bold group-hover:opacity-80 transition-colors" style={{ color: 'var(--citadel-accent)' }}>Books</h2>
            <p className="mt-4 text-sm leading-relaxed font-medium opacity-70" style={{ color: 'var(--citadel-text)' }}>Explore the compiled archives of the known world.</p>
          </Link>

          {/* Dragons Card */}
          <Link
            to="/dragons"
            onClick={() => playSFX('parchment')}
            className="group backdrop-blur-xl border rounded-2xl p-10 transition-all hover:-translate-y-2 shadow-xl"
            style={{
              backgroundColor: 'var(--citadel-surface)',
              borderColor: 'var(--citadel-border)',
              boxShadow: 'var(--citadel-shadow)'
            }}
          >
            <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">🐉</div>
            <h2 className="text-2xl font-bold group-hover:opacity-80 transition-colors" style={{ color: 'var(--citadel-accent)' }}>Dragons</h2>
            <p className="mt-4 text-sm leading-relaxed font-medium opacity-70" style={{ color: 'var(--citadel-text)' }}>Behold the legendary fire-breathers of Old Valyria.</p>
          </Link>
        </div>
      </div>

      {/* 
        INLINE CSS ANIMATIONS
        ---------------------
        I added a custom fadeIn animation to make the entrance look more professional.
      */}

      {/* Custom CSS animation that makes the page content fade in smoothly on load.
          Starts 30px below final position and invisible, then animates into place. */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
      `}</style>
    </div>
  )
}

export default HomePage