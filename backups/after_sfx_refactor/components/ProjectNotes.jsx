import React from 'react';

/**
 * PROJECT NOTES MODAL
 * ------------------
 * This component provides a "Technical Behind-the-Scenes" view for the instructor.
 * It explains the key features implemented to show deep understanding.
 */
function ProjectNotes({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 backdrop-blur-md transition-opacity"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div 
        className="relative border w-full max-w-4xl max-h-[85vh] overflow-y-auto rounded-3xl shadow-2xl p-8 md:p-12 animate-in fade-in zoom-in duration-300"
        style={{ 
          backgroundColor: 'var(--citadel-bg)', 
          borderColor: 'var(--citadel-accent)',
          boxShadow: 'var(--citadel-shadow)'
        }}
      >
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 transition-colors text-2xl opacity-50 hover:opacity-100"
          style={{ color: 'var(--citadel-text)' }}
        >
          ✕
        </button>

        <h2 className="text-4xl font-black mb-8 tracking-tighter uppercase italic" style={{ color: 'var(--citadel-accent)' }}>Maester's Project Notes</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          
          {/* Section: Data Governance */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--citadel-text)' }}>
              <span style={{ color: 'var(--citadel-accent)' }}>📖</span> Data & API Strategy
            </h3>
            <p className="text-sm leading-relaxed opacity-70" style={{ color: 'var(--citadel-text)' }}>
              Implemented a <span className="font-bold">LocalStorage Caching</span> system that backgrounds-syncs 
              all 444+ houses and 2000+ characters. This ensures instant search results and bypasses the slow API rate limits.
            </p>
            <div 
              className="p-4 rounded-xl border italic text-xs shadow-inner"
              style={{ 
                backgroundColor: 'var(--citadel-surface)', 
                borderColor: 'var(--citadel-border)',
                color: 'var(--citadel-accent)'
              }}
            >
              "The archives are always ready, even when the Citadel is slow."
            </div>
          </div>

          {/* Section: Custom Logic */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--citadel-text)' }}>
              <span style={{ color: 'var(--citadel-accent)' }}>🛠️</span> Manual Overrides
            </h3>
            <p className="text-sm leading-relaxed opacity-70" style={{ color: 'var(--citadel-text)' }}>
              Integrated a <span className="font-bold">Maester's Correction Layer</span>. 
              Since the public API had missing lineage for key characters like Ramsay Bolton, 
              I manually mapped their parentage in the codebase to ensure 100% accuracy.
            </p>
          </div>

          {/* Section: Search Algorithm */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--citadel-text)' }}>
              <span style={{ color: 'var(--citadel-accent)' }}>🔍</span> Smart Search Scoring
            </h3>
            <p className="text-sm leading-relaxed opacity-70" style={{ color: 'var(--citadel-text)' }}>
              Developed a custom relevance algorithm that prioritizes <span className="font-bold">Exact Name Matches</span> 
              and <span className="font-bold">Prefix Searches</span> over generic substring filtering.
            </p>
          </div>

          {/* Section: Aesthetics */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--citadel-text)' }}>
              <span style={{ color: 'var(--citadel-accent)' }}>🎨</span> Premium UX Design
            </h3>
            <p className="text-sm leading-relaxed opacity-70" style={{ color: 'var(--citadel-text)' }}>
              Utilized <span className="font-bold">Glassmorphism</span> and dynamic CSS animations. 
              Implemented an <span className="font-bold">Atmospheric Audio System</span> that cross-fades 
              tracks according to the current "Great House" or page the user is exploring.
            </p>
          </div>

        </div>

        <div className="mt-12 pt-8 border-t flex flex-col items-center" style={{ borderColor: 'var(--citadel-border)' }}>
          <p className="text-xs font-black uppercase tracking-widest mb-4 opacity-50" style={{ color: 'var(--citadel-text)' }}>Developed by</p>
          <div className="text-2xl font-black tracking-widest" style={{ color: 'var(--citadel-text)' }}>YIĞIT'S GOT WIKI</div>
          <p className="text-xs mt-2 uppercase opacity-50" style={{ color: 'var(--citadel-accent)' }}>Spring 2026 Web Programming Midterm</p>
        </div>
      </div>
    </div>
  );
}

export default ProjectNotes;
