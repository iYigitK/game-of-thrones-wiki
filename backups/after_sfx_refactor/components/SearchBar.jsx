import React from 'react';

/**
 * SEARCH BAR COMPONENT
 * --------------------
 * A sleek, interactive input component used across all listing pages.
 * It features a glassmorphism design and real-time feedback.
 * 
 * Props:
 * - value: The current text typed into the search bar.
 * - onChange: Callback function to update the search state in the parent.
 * - placeholder: Localized text for the input box (like "Search books...").
 * - isSyncing: A technical flag to show if the background indexing is running.
 */
function SearchBar({ value, onChange, placeholder = "Search...", isSyncing = false }) {
  return (
    <div className="relative max-w-2xl mb-12">

      {/* 
        DECORATIVE SEARCH ICON
        We use a fixed search emoji positioned inside the input box for better visuals.
      */}
      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <span className="text-xl">🔍</span>
      </div>

      {/* 
        MAIN TEXT INPUT
        Note: The 'backdrop-blur' class creates that premium semi-transparent effect.
      */}
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-12 pr-12 py-4 backdrop-blur-md border rounded-2xl transition-all shadow-lg focus:outline-none focus:ring-2 focus:ring-opacity-50"
        style={{
          backgroundColor: 'var(--citadel-surface)',
          borderColor: 'var(--citadel-border)',
          color: 'var(--citadel-text)',
          boxShadow: 'var(--citadel-shadow)',
          '--tw-ring-color': 'var(--citadel-accent)'
        }}
      />

      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute inset-y-0 right-0 pr-4 flex items-center transition-opacity hover:opacity-100 opacity-50"
          style={{ color: 'var(--citadel-text)' }}
        >
          <span className="text-xl">✕</span>
        </button>
      )}

      {isSyncing && !value && (
        <div className="absolute -bottom-7 left-2 flex items-center gap-2 opacity-60">
          <span className="animate-spin inline-block text-xs" style={{ color: 'var(--citadel-text)' }}>🔄</span>
          <span className="text-xs font-medium italic" style={{ color: 'var(--citadel-text)' }}>Syncing Citadel archives...</span>
        </div>
      )}
    </div>
  );
}

export default SearchBar;
