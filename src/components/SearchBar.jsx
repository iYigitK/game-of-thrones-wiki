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
        🔍 emoji positioned inside the input on the left. Uses pointer-events-none
        so clicks pass through to the actual input field underneath.
      */}
      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
        <span className="text-xl">🔍</span>
      </div>

      {/* 
        MAIN TEXT INPUT
        Glassmorphism styling with backdrop-blur. The pl-12 (padding-left) makes room
        for the search icon. pr-12 makes room for the clear button.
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

      {/* Clear button (X)
          Only visible when there's text in the search box. Clicking it clears the input.
          The opacity-50 hover:opacity-100 creates a subtle fade-in effect.
      */}
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute inset-y-0 right-0 pr-4 flex items-center transition-opacity hover:opacity-100 opacity-50"
          style={{ color: 'var(--citadel-text)' }}
        >
          <span className="text-xl">✕</span>
        </button>
      )}

      {/* Sync indicator
          Small loading message that appears below the search bar when background sync
          is running. Tells users "we're still downloading the full archive, hold tight!"
      */}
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