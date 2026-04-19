import React from 'react';

/**
 * FILTER BAR COMPONENT
 * --------------------
 * A dynamic, configuration-driven filtering interface.
 * Instead of hardcoding filters, this component reads a 'config' array 
 * and renders either a 'select' dropdown or a 'toggle' button.
 * 
 * Props:
 * - filters: Object containing the current active filter values.
 * - onFilterChange: Function called when a user picks a different option.
 * - config: An array of objects defining which filters to show.
 */
function FilterBar({ filters, onFilterChange, config }) {
  return (
    /* 
     * Container with a subtle background and backdrop blur.
     * Flex-wrap ensures that on mobile devices, the filters stack vertically.
     */
    <div 
      className="flex flex-wrap items-center gap-4 mb-10 p-4 rounded-2xl border backdrop-blur-sm"
      style={{ 
        backgroundColor: 'rgba(30, 41, 59, 0.1)', 
        borderColor: 'var(--citadel-border)' 
      }}
    >
      
      {/* Visual indicator for the 'Filters' section */}
      <div className="flex items-center gap-2 mr-2" style={{ color: 'var(--citadel-accent)', opacity: '0.7' }}>
        <span className="text-xl">⚖️</span>
        <span className="text-xs font-black uppercase tracking-widest pl-2 border-l" style={{ borderColor: 'var(--citadel-border)' }}>Filters</span>
      </div>
      
      {config.map((item) => (
        <div key={item.name} className="flex-1 min-w-[150px]">
          {/* TYPE A: SELECT DROPDOWN */}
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
          ) : /* TYPE B: TOGGLE BUTTON (Boolean filters) */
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

      {/* RESET BUTTON */}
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
