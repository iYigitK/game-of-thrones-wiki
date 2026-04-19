import React from 'react';

/**
 * PAGINATION COMPONENT
 * --------------------
 * High-quality reusable component to handle browsing through large lists 
 * (like the 2000+ characters in the Citadel database).
 * 
 * Props:
 * - page: The current page number (Integer).
 * - setPage: Function to change the current page.
 * - hasMore: Boolean to check if there's a "Next" page.
 * - disabled: Boolean to freeze buttons during network sync or loading.
 */
function Pagination({ page, setPage, hasMore = true, disabled = false }) {
  
  /* 
   * handlePageChange
   * -----------------
   * I've integrated a'scrollTo' call here so that whenever a user flips a page, 
   * the view automatically jumps back to the top of the new list.
   * This provides a much smoother UX (User Experience).
   */
  const handlePageChange = (direction) => {
    // We update the state in the parent component
    setPage((p) => direction === 'next' ? p + 1 : Math.max(1, p - 1));
    
    // Smooth scroll back to top of archives
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex gap-4 items-center justify-center mt-12 pb-8">
      
      {/* 
        PREVIOUS PAGE BUTTON
        Disabled automatically if we are on the first page or if the system is busy.
      */}
      <button
        onClick={() => handlePageChange('prev')}
        disabled={page === 1 || disabled}
        className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-800/50 text-white border border-slate-700 rounded-xl font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:border-yellow-500/50"
      >
        ← Previous
      </button>

      {/* 
        CURRENT PAGE INDICATOR
        A decorative box showing the Maester where they currently are in the archives.
      */}
      <div className="px-5 py-2.5 bg-slate-800/50 backdrop-blur-md border border-yellow-500/30 rounded-xl text-yellow-500 font-black min-w-[3rem] text-center">
        {page}
      </div>

      {/* 
        NEXT PAGE BUTTON
        Uses 'hasMore' logic to know when we've reached the end of the API's scrolls.
      */}
      <button
        onClick={() => handlePageChange('next')}
        disabled={!hasMore || disabled}
        className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-800/50 text-white border border-slate-700 rounded-xl font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:border-yellow-500/50"
      >
        Next →
      </button>
    </div>
  );
}

export default Pagination;
