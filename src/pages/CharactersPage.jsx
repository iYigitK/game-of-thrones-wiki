import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import SearchBar from '../components/SearchBar'
import FilterBar from '../components/FilterBar'
import Pagination from '../components/Pagination'
import CharacterCard from '../components/CharacterCard'

/* 
 * CHARACTERS PAGE
 * ---------------
 * This is the most complex page in the application.
 * 
 * The hall of names - where every soul who walked the Seven Kingdoms is recorded.
 * This is the most complex page in the wiki because we're dealing with 2134 characters.
 * I implemented a background synchronization system that caches all characters to 
 * localStorage, so users don't have to wait for API pagination every time they visit.
 * 
 * The background music is called Stark Theme, and it is one of the most beautiful
 * pieces of music ever composed. It gives North vibes and since most people -not me :)
 * watch the show in perspective of the Starks, I thought putting Stark theme into 
 * characters page would be a good choice. Winter is Coming! 🐺
 * 
 * Note: API is not updated to season 8, aka the finale of the Game of Thrones. It is
 * still in season 6. I think it is because the API is trying to continue parallel with
 * the books and since the last book, The Winds of Winter, is not out yet, they stopped 
 * updating the API. I hope the last book comes out soon, but I highly think it is ready
 * and will be released after George R. R. Martin is dead as his heritage. Because he is
 * scared to get harsh criticism from the fans.
 * 
 * Or maybe he has a heir, like his son, that will continue the story after him. Who knows lol.
 */

/* 
 * INTELLIGENT CACHING SYSTEM
 * --------------------------
 * The Citadel's ravens are slow. To avoid bombarding the API with 107 pages
 * of requests every single time someone visits, I cache everything locally.
 * 
 * Think of it like the maesters copying scrolls into their personal library.
 * Once we have a character recorded, we don't need to ask the Citadel again.
*/

/* 
 * BACKGROUND SYNCHRONIZATION
 * --------------------------
 * While the user browses the first 20 characters, this quietly fetches the
 * remaining 2114 in the background. It's like having a maester's apprentice
 * working in the back room while you read in the front hall.
 * 
 * The 200ms delay between requests is intentional - we're being polite to
 * the API, like a well-mannered guest at a Tyrell feast.
 */
function CharactersPage() {
  /* --- STATE MANAGEMENT --- 
    This is where we store the data that will be used in the page.

    - characters: This state holds the list of characters that will be displayed on the page.
    - allCharacters: This state holds the list of all characters that are available in the 
                     database.
    - loading: This state is used to show a loading indicator while the characters are being 
               fetched from the database.
    - syncing: This state is used to show a loading indicator while the characters are being 
               fetched from the database.
    - syncProgress: This state is used to show the progress of the background sync.
    - page: This state is used to keep track of the current page.
    - search: This state holds the search query that will be used to filter the characters.
    - filters: This state holds the filters that will be used to filter the characters.

    Fun Fact: Some character information is missing in the API. For example, the father of
    Ramsay Snow is Roose Bolton. But the API says his father is null. I don't know why..
    Ramsay is actually a illegitimate son of Roose Bolton, but he still is son of Roose Bolton.
    Also, his mother is said to be "Miller's Wife" and she is not a noblewoman. Roose Bolton
    made a non-consensual intercourse with her.

    Although, I tried to put some of them using my own knowledge about the show. But not all of
    them, I just tried to add a few. They are in api.js file of services folder. 
  */

  // Current page records to display in the grid
  const [characters, setCharacters] = useState([])

  // The full list of all characters (the local "database")
  const [allCharacters, setAllCharacters] = useState([])

  // UI states for loading and sync progress
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [syncProgress, setSyncProgress] = useState(0)

  // Pagination and Filter states
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({ gender: '', culture: '', status: '' })

  // Known total number of characters in the official API
  const TOTAL_EXPECTED = 2134;

  /* 
   * [1] INITIAL LOAD & CLEANUP
   * --------------------------
   * When the page first loads, we check if we already have the data in 
   * the browser's localStorage. If not, we start the background syncronization.
   * 
   * Check if we have characters stored locally from a previous visit.
   * Like finding notes you left in a book. If the cache is incomplete
   * (less than 95% of expected 2134 characters), trigger a background sync.
   */
  useEffect(() => {
    const cached = localStorage.getItem('got_characters_cache');
    if (cached) {
      /* 
       * We first check our local shelves for existing records.
       * If the ink is dry and the scrolls are complete, we avoid sending 
       * more ravens to the distant Citadel servers.
       */
      const parsed = JSON.parse(cached);

      /* 
       * Data Integrity Check:
       * Sometimes the cache might get corrupted or have duplicates.
       * We use a Map to ensure every character has a unique URL.
       */
      const uniqueMap = new Map();
      parsed.forEach(c => {
        if (c.url && c.name) uniqueMap.set(c.url, c);
      });
      const cleanedList = Array.from(uniqueMap.values());

      setAllCharacters(cleanedList);

      /* Save the cleaned list back to storage */
      localStorage.setItem('got_characters_cache', JSON.stringify(cleanedList));

      /* If we have significantly less than the total, keep syncing in background */
      if (cleanedList.length < TOTAL_EXPECTED * 0.95) {
        setSyncing(true);
      }
    } else {
      // No cache found, full sync required
      setSyncing(true);
    }
  }, []);

  /* 
   * [2] BACKGROUND SYNCHRONIZATION LOGIC
   * -------------------------
   * This effect runs if 'syncing' is true. 
   * It fetches pages of 50 characters at a time until the whole archive is downloaded.
   * This makes the app feel like a real professional tool.
   */
  useEffect(() => {
    let isMounted = true; // Prevents state updates if the user leaves the page

    /* This function is used to sync the database with the API.
       Quietly fetch all remaining characters in the background while the user browses.
       Uses 50 characters per page (API max) and waits 200ms between requests to avoid
       overwhelming the API. Think of it as a maester's apprentice copying scrolls
       while you read the first chapter. */
    const syncDatabase = async () => {
      const characterMap = new Map(allCharacters.map(c => [c.url, c]));
      let currentPage = Math.floor(characterMap.size / 50) + 1;

      try {
        /* 
         * The Great Chronicling: 
         * We loop until we reach the TOTAL_EXPECTED number of souls. 
         * We send out ravens (API calls) in flocks of 50 records at a time.
         */
        while (isMounted && characterMap.size < TOTAL_EXPECTED) {
          const response = await fetch(`https://anapioficeandfire.com/api/characters?page=${currentPage}&pageSize=50`)
          const data = await response.json();

          if (!data || data.length === 0) break; // If the data is empty, break the loop

          let addedCount = 0;
          data.forEach(c => {
            // Only add characters that have a name (skip anonymous records)
            // Ensuring no two records claim the same heritage or title.
            if (c.name && !characterMap.has(c.url)) {
              characterMap.set(c.url, c);
              addedCount++;
            }
          });

          /* Update the state and cache every time we get a fresh batch of 50 */
          if (addedCount > 0) {
            const newList = Array.from(characterMap.values());
            setAllCharacters(newList);
            setSyncProgress(newList.length);
            localStorage.setItem('got_characters_cache', JSON.stringify(newList));
          }

          currentPage++;
          // A moment's rest for the ravens; we must not weary our messengers 
          // or overwhelm the high septon's servers.
          await new Promise(r => setTimeout(r, 200));
        }
      } catch (err) {
        console.error("Sync error:", err);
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
   * DYNAMIC FILTER OPTIONS
   * -----------------------
   * Instead of hardcoding cultures, we extract all unique cultures 
   * from the list we just fetched!
   * 
   * Extract all unique culture values from our character database to populate
   * the filter dropdown. Memoized so we don't rebuild this list on every render.
   * Only recalculates when allCharacters changes.
   */
  const cultures = useMemo(() => {
    const set = new Set(allCharacters.map(c => c.culture).filter(Boolean));
    return Array.from(set).sort();
  }, [allCharacters]);

  /* 
   * [3] HIERARCHY OF HERALDRY (SCORING)
   * ----------------------------------
   * Determines who is most worthy of the seeker's attention.
   * Exact matches are given the highest honor, while names starting 
   * with the query are granted second priority.
   * 
   * The brain of the page. Applies filters first (gender, culture, status), then
   * ranks search results by relevance. Exact name match = 1000 points, starts with
   * query = 500 points, etc. Returns sorted array of scored characters.
   */
  const filteredResults = useMemo(() => {
    const query = search.toLowerCase().trim();
    const terms = query.split(/\s+/).filter(t => t.length > 0);

    return allCharacters
      .map(c => {
        // Apply Category Filters First
        if (filters.gender && c.gender !== filters.gender) return null;
        if (filters.culture && c.culture !== filters.culture) return null;
        if (filters.status === 'Alive' && c.died) return null;
        if (filters.status === 'Dead' && !c.died) return null;

        // If no search query, return the character with a score of 0
        if (!query) return { ...c, score: 0 };

        const name = c.name.toLowerCase();
        const aliases = c.aliases.map(a => a.toLowerCase());

        let score = 0;

        // Exact name match gets the highest priority
        if (name === query) score += 1000;
        // Names starting with the query get second priority
        else if (name.startsWith(query)) score += 500;

        // Check if ALL search terms match somewhere in the name or aliases
        const allTermsMatch = terms.every(term =>
          name.includes(term) || aliases.some(a => a.includes(term))
        );

        if (!allTermsMatch) return null;

        // Add points for each term that matches
        score += 100;
        // Base score for matching all terms
        terms.forEach(term => { // Add 50 points for each term that matches
          if (name.includes(` ${term}`) || name.startsWith(term)) score += 50;
        });

        return { ...c, score };
      })
      .filter(Boolean)
      /* Sort by score primarily, and alphabetically secondarily */
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  }, [search, allCharacters, filters]);

  /* Handler called by the FilterBar component.
   * Updates filter state and resets to page 1. Simple but critical - without the
   * page reset, users might be stuck on page 47 after applying a filter. */
  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
    // Returning to the first volume of the filtered collection.
    setPage(1);
  };

  /* 
   * [4] FINAL DISPLAY LOGIC
   * -----------------------
   * Decides which characters actually get rendered on the screen.
   * Decides what to show: if no filters/search active, show paginated slice of all
   * characters. If filtering/searching, show top 40 results. This effect runs
   * whenever search, page, filters, or data changes.
   */
  useEffect(() => {
    setLoading(true);
    const results = filteredResults || [];

    /* 
     * If there's no active search/filter, we show the paginated baseline list.
     */
    if (!search.trim() && !filters.gender && !filters.culture && !filters.status) {
      const startIndex = (page - 1) * 20;
      // Sort alphabetically for the default view
      const sortedBaseline = [...allCharacters].sort((a, b) => a.name.localeCompare(b.name));
      setCharacters(sortedBaseline.slice(startIndex, startIndex + 20));
    } else {
      /* 
       * If searching, we show the top 40 matches without pagination 
       * (Users expect a single list when searching).
       */
      setCharacters(results.slice(0, 40));
    }
    setLoading(false);
  }, [search, page, allCharacters, filteredResults, filters]);

  /* Configuration object for the FilterBar component */
  const characterFilterConfig = [
    { name: 'gender', label: 'All Genders', type: 'select', options: ['Male', 'Female'] },
    { name: 'culture', label: 'All Cultures', type: 'select', options: cultures },
    { name: 'status', label: 'All Status', type: 'select', options: ['Alive', 'Dead'] },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {/* Header section with search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-10">
        <div className="flex-1">
          <h1 className="text-5xl font-black mb-4 tracking-tighter" style={{ color: 'var(--citadel-accent)' }}>⚔️ CHARACTERS</h1>
          <p className="text-lg max-w-xl font-medium opacity-70" style={{ color: 'var(--citadel-text)' }}>
            Explore the heroes, villains, and everyone in between from the Seven Kingdoms.
          </p>
        </div>
        <div className="w-full md:w-1/2 lg:w-1/3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search characters..."
            isSyncing={syncing}
          />
        </div>
      </div>

      {/* Filter Section */}
      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        config={characterFilterConfig} />

      {/* Sync Status Progress */}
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
              Syncing Citadel Archives...
            </span>
            <span className="font-black" style={{ color: 'var(--citadel-accent)' }}>
              {Math.round((syncProgress / TOTAL_EXPECTED) * 100)}%
            </span>
          </div>
          <div className="w-full bg-slate-700/20 h-2 rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-500 shadow-md"
              style={{
                width: `${(syncProgress / TOTAL_EXPECTED) * 100}%`,
                backgroundColor: 'var(--citadel-accent)'
              }}
            />
          </div>
        </div>
      )}

      {/* Grid Content */}
      <div className="mb-8 flex justify-between items-center">
        <h2 className="text-2xl font-bold" style={{ color: 'var(--citadel-text)' }}>
          {search ? `Search Results (${characters.length})` : `All Characters`}
        </h2>
        {!search && allCharacters.length > 0 && (
          <span className="text-sm font-medium opacity-50" style={{ color: 'var(--citadel-text)' }}>
            Indexed {allCharacters.length} characters
          </span>
        )}
      </div>

      {loading && characters.length === 0 ? (
        <div className="flex justify-center items-center py-40">
          <div className="animate-spin text-5xl">⚔️</div>
        </div>) : characters.length === 0 ? (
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
              The scrolls don't contain any mention of your query. Try a different name or House.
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
          {/* THE CHARACTER GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-16">
            {characters.map((character) => (
              <CharacterCard key={character.url} character={character} />
            ))}
          </div>

          {/* PAGINATION: Only visible when NOT searching */}
          {!search && (
            <Pagination
              page={page}
              setPage={setPage}
              hasMore={page * 20 < TOTAL_EXPECTED}
              /* Disable pagination if we are still doing the initial heavy sync */
              disabled={syncing && characters.length === 0}
            />
          )}
        </>
      )}
    </div>
  )
}

export default CharactersPage