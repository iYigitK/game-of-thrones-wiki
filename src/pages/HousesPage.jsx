import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAudio } from '../context/AudioContext';
import SearchBar from '../components/SearchBar'
import FilterBar from '../components/FilterBar'
import Pagination from '../components/Pagination'

/**
 * HOUSES PAGE
 * -----------
 * This page displays all the noble houses of Westeros.
 * 
 * The great lineages of Westeros - from the wolves of the North to the lions
 * of Casterly Rock. Like the characters page, it uses a background sync to 
 * index all 444 houses for an instant, responsive search experience.
 * 
 * The background music is called Rains of Castamere. It is a Lannister song.
 * It is a very beautiful song, but it is also very sad. The origion of song 
 * is about how the Lannisters destroyed the House Reyne of Castamere, which
 * is a bannerlord in Westernlands. They rebelled against their overlords, to
 * the House Lannister of Casterly Rock. And Lannisters destroyed them completely.
 * 
 * The song is played in the show in many important scenes, and is the most iconic
 * song in the show. Lannisters ruled the continent through almost all of the show,
 * that's why I wanted to put this song in the houses page. And it is also my favorite 
 * house in the show! Hear me Roar! 🦁
 * 
 * Fun fact: There are 444 houses in the API, but most are minor bannermen you've
 * never heard of. The real power lies with maybe 20 great houses.
 * 
 */

/* 
 * REGION-BASED FILTERING
 * ----------------------
 * Westeros is divided into regions: The North, The Reach, Dorne, etc.
 * Each has its own culture, climate, and political dynamics.
 * 
 * Filtering by region helps users explore the geographical politics - like
 * how Northern houses are fiercely loyal to the Starks, while Reach houses
 * play the game with smiles and schemes.
 */
function HousesPage() {
  const { playSFX } = useAudio();
  /* --- STATE MANAGEMENT --- */

  // Current batch of houses visible on the screen
  const [houses, setHouses] = useState([])

  // The full internal database of all noble houses
  const [allHouses, setAllHouses] = useState([])

  // Sync and Loading progress states
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [syncProgress, setSyncProgress] = useState(0)

  // User interaction states
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({
    region: '', hasWords: false, hasSeat: false
  })

  // The total number of houses in the "An API of Ice and Fire" database
  const TOTAL_EXPECTED = 444;

  /* 
   * [1] INITIAL CACHE LOAD
   * -----------------------
   * On first mount, I attempt to recover the house archives from localStorage.
   * Same pattern as characters - load houses from localStorage if available.
   * 444 houses total. If cache is incomplete, trigger background synchronization.
   */
  useEffect(() => {
    const cached = localStorage.getItem('got_houses_cache');
    if (cached) {
      /* 
       * Scanning the Great Library's indexes (localStorage) to see if we've 
       * already chronicled these noble houses.
       */
      const parsed = JSON.parse(cached);

      // Basic data cleaning to ensure unique records using the URL as a key
      const uniqueMap = new Map();
      parsed.forEach(h => {
        if (h.url && h.name) uniqueMap.set(h.url, h);
      });
      const cleanedList = Array.from(uniqueMap.values());

      setAllHouses(cleanedList);
      localStorage.setItem('got_houses_cache', JSON.stringify(cleanedList));

      // Resume syncing if the archive is incomplete (less than 95% of total)
      if (cleanedList.length < TOTAL_EXPECTED * 0.95) {
        setSyncing(true);
      }
    } else {
      // Archive empty: begin full synchronization
      setSyncing(true);
    }
  }, []);

  /* 
   * [2] BACKGROUND SYNCHRONIZATION LOGIC
   * --------------------------
   * This effect runs in the background. It fetches pages of 50 houses 
   * until the entire library is downloaded locally.
   * 
   * I fetch the remaining houses 50 at a time until I have all 444.
   * I save my progress to localStorage after each batch.
   */
  useEffect(() => {
    let isMounted = true;

    const syncDatabase = async () => {
      const houseMap = new Map(allHouses.map(h => [h.url, h]));
      let currentPage = Math.floor(houseMap.size / 50) + 1;

      try {
        /* 
         * The Grand Muster: 
         * Gathering the banners of every house from the Wall to Dorne. 
         * Even a raven takes time to fly across the kingdoms.
         */
        while (isMounted && houseMap.size < TOTAL_EXPECTED) {
          const response = await fetch(`https://anapioficeandfire.com/api/houses?page=${currentPage}&pageSize=50`)
          const data = await response.json();

          if (!data || data.length === 0) break;

          let addedCount = 0;
          data.forEach(h => {
            // I ignore houses without names to keep the lists clean
            if (h.name && !houseMap.has(h.url)) {
              houseMap.set(h.url, h);
              addedCount++;
            }
          });

          // Update the local storage and state after each batch
          if (addedCount > 0) {
            const newList = Array.from(houseMap.values());
            setAllHouses(newList);
            setSyncProgress(newList.length);
            localStorage.setItem('got_houses_cache', JSON.stringify(newList));
          }

          currentPage++;
          // A moment's rest for the messengers.
          await new Promise(r => setTimeout(r, 200));
        }
      } catch (err) {
        console.error("House sync error:", err);
      } finally {
        if (isMounted) setSyncing(false);
      }
    };

    if (syncing) {
      syncDatabase();
    }

    return () => { isMounted = false; };
  }, [syncing]);

  /* 
   * DYNAMIC REGION LIST
   * --------------------
   * I build a list of all regions present in my data to use for the filter dropdown.
   */
  const regions = useMemo(() => {
    /* Mapping the Geography of Power: Distilling the vast records into unique regions. */
    const set = new Set(allHouses.map(h => h.region).filter(Boolean));
    return Array.from(set).sort();
  }, [allHouses]);

  /* 
   * [3] THE LOGIC OF SWORN FEALTY (SCORING)
   * ---------------------------------------
   * Determining which house is most relevant to the seeker's inquiry.
   * 
   * Filters houses by region, hasWords, hasSeat, then ranks search matches.
   * Search checks house name, words (motto), and region for relevance.
   */
  const filteredResults = useMemo(() => {
    const query = search.toLowerCase().trim();
    const terms = query.split(/\s+/).filter(t => t.length > 0);

    return allHouses
      .map(h => {
        // [A] Apply Category Filters
        if (filters.region && h.region !== filters.region) return null;
        if (filters.hasWords && !h.words) return null;
        if (filters.hasSeat && (!h.seats || h.seats.length === 0 || h.seats[0] === "")) return null;

        // Base case: no query, score is 0
        if (!query) return { ...h, score: 0 };

        const name = h.name.toLowerCase();
        const words = (h.words || "").toLowerCase();
        const region = (h.region || "").toLowerCase();

        let score = 0;

        // Exact name match is top priority
        if (name === query) score += 1000;
        else if (name.startsWith(query)) score += 500;

        // Every term must be found in either Name, Words, or Region
        const allTermsMatch = terms.every(term =>
          name.includes(term) || words.includes(term) || region.includes(term)
        );

        if (!allTermsMatch) return null;

        score += 100;
        terms.forEach(term => {
          // Bonus score for prefix matches
          if (name.includes(` ${term}`) || name.startsWith(term)) score += 50;
          if (words.includes(term)) score += 20;
        });

        return { ...h, score };
      })
      .filter(Boolean)
      /* Secondary sort by alphabetical name */
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  }, [search, allHouses, filters]);

  /* Handler passed to child components to update the filter state */
  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
    setPage(1); // Reset pagination for new filter set
  };

  /* 
   * [4] UPDATE DISPLAY LIST
   * -----------------------
   * Final step: slice the results for pagination or searching.
   */
  useEffect(() => {
    setLoading(true);
    const results = filteredResults || [];

    /* Default behavior: paginate alphabetical list */
    if (!search.trim() && !filters.region && !filters.hasWords && !filters.hasSeat) {
      const startIndex = (page - 1) * 20;
      const sortedBaseline = [...allHouses].sort((a, b) => a.name.localeCompare(b.name));
      setHouses(sortedBaseline.slice(startIndex, startIndex + 20));
    } else {
      /* Search behavior: show top 40 results in one go */
      setHouses(results.slice(0, 40));
    }
    setLoading(false);
  }, [search, page, allHouses, filteredResults, filters]);

  /* CONFIG for the FilterBar component 
   * I have three filters: Region dropdown, "Has House Words" toggle, "Has Ancestral Seat" toggle. */
  const houseFilterConfig = [
    { name: 'region', label: 'All Regions', type: 'select', options: regions },
    { name: 'hasWords', label: 'Has House Words', type: 'toggle' },
    { name: 'hasSeat', label: 'Has Ancestral Seat', type: 'toggle' },
  ];

  /* Helper function to extract ID from URL string */
  const getId = (url) => url.split('/').pop()

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-10">
        <div className="flex-1">
          <h1 className="text-5xl font-black mb-4 tracking-tighter uppercase" style={{ color: 'var(--citadel-accent)' }}>🏰 Great Houses</h1>
          <p className="text-lg max-w-xl font-medium opacity-70" style={{ color: 'var(--citadel-text)' }}>
            The noble lineages and sworn allegiances that shape the fate of the Seven Kingdoms.
          </p>
        </div>
        <div className="w-full md:w-1/2 lg:w-1/3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search houses..."
            isSyncing={syncing}
          />
        </div>
      </div>

      {/* FILTER BAR SECTION */}
      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        config={houseFilterConfig}
      />

      {/* SYNC STATUS: Indicated background download progress */}
      {syncing && (
        <div
          className="mb-12 backdrop-blur-sm border p-6 rounded-2xl flex flex-col gap-4 shadow-xl"
          style={{
            backgroundColor: 'var(--citadel-surface)',
            borderColor: 'var(--citadel-border)'
          }}
        >
          <div className="flex justify-between items-center text-sm">
            <span className="font-bold flex items-center gap-2" style={{ color: 'var(--citadel-text)' }}>
              <span className="animate-spin inline-block">🔄</span>
              Syncing House Archives...
            </span>
            <span className="font-black" style={{ color: 'var(--citadel-accent)' }}>
              {Math.round((syncProgress / TOTAL_EXPECTED) * 100)}%
            </span>
          </div>
          <div className="w-full bg-slate-700/20 h-2 rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${(syncProgress / TOTAL_EXPECTED) * 100}%`,
                backgroundColor: 'var(--citadel-accent)'
              }}
            />
          </div>
        </div>
      )}

      {/* Results Header */}
      <div className="mb-8 flex justify-between items-center">
        <h2 className="text-2xl font-bold" style={{ color: 'var(--citadel-text)' }}>
          {search ? `Search Results (${houses.length})` : `All Houses`}
        </h2>
        {!search && allHouses.length > 0 && (
          <span className="text-sm font-medium opacity-50" style={{ color: 'var(--citadel-text)' }}>
            Indexed {allHouses.length} houses
          </span>
        )}
      </div>

      {/* MAIN CARDS GRID */}
      {loading && houses.length === 0 ? (
        <div className="flex justify-center items-center py-40">
          <div className="animate-spin text-5xl">🏰</div>
        </div>) : houses.length === 0 ? (
          // No results found view
          <div
            className="text-center py-32 rounded-3xl border"
            style={{
              backgroundColor: 'var(--citadel-surface)',
              borderColor: 'var(--citadel-border)'
            }}
          >
            <div className="text-6xl mb-6 grayscale opacity-40">🕯️</div>
            <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--citadel-accent)' }}>No records found</h3>
            <p className="max-w-sm mx-auto opacity-70" style={{ color: 'var(--citadel-text)' }}>
              No house matches your search criteria. Try different terms.
            </p>
            {search && (
              <button
                onClick={() => setSearch('')}
                className="mt-8 font-bold underline transition-opacity hover:opacity-80"
                style={{ color: 'var(--citadel-accent)' }}
              >
                Clear search archives
              </button>
            )}
          </div>) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {houses.map(house => (
              <Link
                key={house.url}
                to={`/detail/houses/${getId(house.url)}`}
                className="group block"
              >
                {/* House Card with Hover animations */}
                <div
                  className="backdrop-blur-md border p-8 rounded-3xl transition-all hover:-translate-y-2 flex flex-col relative overflow-hidden h-full shadow-lg"
                  style={{
                    backgroundColor: 'var(--citadel-surface)',
                    borderColor: 'var(--citadel-border)',
                    boxShadow: 'var(--citadel-shadow)'
                  }}
                >
                  <h2
                    className="text-2xl font-bold group-hover:opacity-80 transition-colors mb-4 line-clamp-2 leading-tight"
                    style={{ color: 'var(--citadel-text)' }}
                  >
                    {house.name}
                  </h2>

                  {/* House Words Section (only shows if available) */}
                  {house.words && (
                    <div
                      className="mb-6 p-3 border-l-4 rounded-r-lg shadow-inner"
                      style={{
                        backgroundColor: 'rgba(146, 64, 14, 0.05)',
                        borderColor: 'var(--citadel-accent)'
                      }}
                    >
                      <p className="italic text-sm font-serif opacity-80" style={{ color: 'var(--citadel-accent)' }}>"{house.words}"</p>
                    </div>
                  )}

                  {/* Card Metadata Footer */}
                  <div className="mt-auto space-y-4 pt-4 border-t" style={{ borderColor: 'var(--citadel-border)' }}>
                    <div>
                      <p className="text-xs uppercase font-black tracking-widest mb-1 opacity-50" style={{ color: 'var(--citadel-text)' }}>Region</p>
                      <div className="flex items-center gap-2">
                        <span className="opacity-70">🗺️</span>
                        <span className="font-medium opacity-80" style={{ color: 'var(--citadel-text)' }}>{house.region || 'Unknown'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Visual background glow effect */}
                  <div
                    className="absolute -bottom-10 -right-10 w-24 h-24 rounded-full blur-3xl opacity-5 transition-all"
                    style={{ backgroundColor: 'var(--citadel-accent)' }}
                  />
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination Controls */}
          {!search && (
            <Pagination
              page={page}
              setPage={setPage}
              hasMore={page * 20 < TOTAL_EXPECTED}
              disabled={syncing && houses.length === 0}
            />
          )}
        </>
      )}
    </div>
  )
}

export default HousesPage