import React from 'react';

/**
 * FILTER BAR COMPONENT
 * --------------------
 * A dynamic, configuration-driven filtering interface.
 * Instead of hardcoding filters, this component reads a 'config' array 
 * and renders either a 'select' dropdown or a 'toggle' button.
 * 
 * This keeps the code DRY (Don't Repeat Yourself) - the same component works
 * for Characters (gender/culture/status), Houses (region/words/seat), and Books (author/year).
 * 
 * Props:
 * - filters: Object containing the current active filter values (like {gender: 'Male', culture: ''})
 * - onFilterChange: Function called when a user picks a different option
 * - config: An array of objects defining which filters to show and their type
 */
function FilterBar({ filters, onFilterChange, config }) {
  return (
    /* 
     * Container with subtle background and backdrop blur.
     * Flex-wrap ensures filters stack vertically on mobile devices instead of overflowing.
     */
    <div
      className="flex flex-wrap items-center gap-4 mb-10 p-4 rounded-2xl border backdrop-blur-sm"
      style={{
        backgroundColor: 'rgba(30, 41, 59, 0.1)',
        borderColor: 'var(--citadel-border)'
      }}
    >

      {/* "⚖️ Filters" label - gives users a clear visual anchor for the filter section. */}
      <div className="flex items-center gap-2 mr-2" style={{ color: 'var(--citadel-accent)', opacity: '0.7' }}>
        <span className="text-xl">⚖️</span>
        <span className="text-xs font-black uppercase tracking-widest pl-2 border-l" style={{ borderColor: 'var(--citadel-border)' }}>Filters</span>
      </div>

      {/* 
        Loop through the config array and render each filter dynamically.
        This means adding a new filter only requires adding one line to the config array!
      */}
      {config.map((item) => (
        <div key={item.name} className="flex-1 min-w-[150px]">
          {/* TYPE A: SELECT DROPDOWN 
              Standard dropdown for multiple options (like selecting a region or culture).
              Uses inline styles for theme compatibility (light/dark mode).
          */}
          {item.type === 'select' ? (
            <select
              value={filters[item.name] || ''}
              onChange={(e) => onFilterChange(item.name, e.target.value)}
              className="w-full border rounded-xl px-4 py-2 text-sm transition-all appearance-none cursor-pointer focus:outline-none focus:ring-1"
              style={{
                backgroundColor: 'var(--citadel-surface)',
                borderColor: 'var(--citadel-border)',
                color: 'var(--citadel-text)',
                '--tw-ring-color': 'var(--citadel-accent)',
                /* We hide the default browser dropdown arrow and add our own SVG arrow icon
                   for consistent styling across browsers. backgroundImage with encoded SVG trick. */
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 1rem center',
                backgroundSize: '1.2em'
              }}
            >
              <option value="" style={{ backgroundColor: 'var(--citadel-surface)', color: 'var(--citadel-text)' }}>{item.label}</option>
              {item.options.map((opt) => (
                <option
                  key={typeof opt === 'string' ? opt : opt.value}
                  value={typeof opt === 'string' ? opt : opt.value}
                  style={{ backgroundColor: 'var(--citadel-surface)', color: 'var(--citadel-text)' }}
                >
                  {typeof opt === 'string' ? opt : opt.label}
                </option>
              ))}
            </select>
          ) : /* TYPE B: TOGGLE BUTTON (Boolean filters) 
                Boolean on/off toggle (like "Has House Words" or "Is Alive").
                Visual feedback: border color changes, dot scales up when active.
             */
            item.type === 'toggle' ? (
              <button
                onClick={() => onFilterChange(item.name, !filters[item.name])}
                className={`w-full px-4 py-2 rounded-xl border text-sm font-medium transition-all flex items-center justify-between gap-2 shadow-sm`}
                style={{
                  backgroundColor: filters[item.name] ? 'rgba(146, 64, 14, 0.1)' : 'var(--citadel-surface)',
                  borderColor: filters[item.name] ? 'var(--citadel-accent)' : 'var(--citadel-border)',
                  color: filters[item.name] ? 'var(--citadel-accent)' : 'var(--citadel-text)'
                }}
              >
                <span className={!filters[item.name] ? 'opacity-70' : ''}>{item.label}</span>
                {/* Visual toggle indicator (dot) */}
                <span
                  className={`w-4 h-4 rounded-full border transition-all ${filters[item.name] ? 'scale-110' : 'scale-90 opacity-40'}`}
                  style={{
                    backgroundColor: filters[item.name] ? 'var(--citadel-accent)' : 'transparent',
                    borderColor: 'var(--citadel-accent)'
                  }}
                />
              </button>
            ) : null}
        </div>
      ))}

      {/* RESET BUTTON
          Only appears when at least one filter is active (not empty string or false).
          Clicking resets all filters to their default empty state.
      */}
      {Object.values(filters).some(v => v !== '' && v !== false) && (
        <button
          onClick={() => {
            config.forEach(c => onFilterChange(c.name, c.type === 'toggle' ? false : ''));
          }}
          className="text-xs font-bold transition-all uppercase tracking-tighter px-2 hover:opacity-100 opacity-50"
          style={{ color: 'var(--citadel-text)' }}
        >
          Reset
        </button>
      )}
    </div>
  );
}

export default FilterBar;