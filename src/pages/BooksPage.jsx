import React, { useState, useEffect, useMemo } from 'react';
import { getBooks } from '../services/api';
import { Link } from 'react-router-dom';
import { useAudio } from '../context/AudioContext';
import SearchBar from '../components/SearchBar'
import FilterBar from '../components/FilterBar'

/**
 * BOOKS PAGE
 * ----------
 * This page lists the primary "A Song of Ice and Fire" book series.
 * Unlike the characters/houses, we don't need a heavy background synchronization here. 
 * Archiving is a slow process, but for these 12 sacred scrolls, the work of the Great 
 * Masters is manageable enough to keep in memory without constant raven-mail syncs.
 * 
 * The background music is called The Crown of Jaehaerys, which played on House of the Dragon season 1 finale,
 * when Rhaenyra Targaryen is crowned in the Dragonstone. I think it is one of the most beautiful pieces of music
 * ever composed, and I though since it is related to the books, I should include it here.
 * 
 * Note: This section is actually NOT about Game of Thrones, but about the universe named "A Song of Ice and Fire".
 * Game of Thrones is just the name of the TV show adaptation of some period of the book series, which is between
 * 298–305 AC. AC means After Conquest here, not "Anno Domini/AD" aka "After Christ/AC", but represents
 * the Aegon the 1st's conquest of continent called Westeros, and establishment of the nine actual kingdoms into
 * one unified kingdom called the Seven Kingdoms.
 */
function BooksPage() {
  const { playSFX } = useAudio();
  /* --- STATE MANAGEMENT --- 
     This is where we store the data that will be used in the page.

     - books: This state holds the list of books that will be displayed on the page.
     - allBooks: This state holds the list of all books that are available in the 
               database.
     - loading: This state is used to show a loading indicator while the books are being 
              fetched from the database.
     - search: This state holds the search query that will be used to filter the books.
     - filters: This state holds the filters that will be used to filter the books.
  */
  const [books, setBooks] = useState([])
  const [allBooks, setAllBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({ author: '', year: '' })

  /*
    FETCHING DATA ON MOUNT
    -----------------------
    This effect runs once when the component mounts to fetch the book data.

    Fun Fact: Citadel is located in Oldtown, which is in the Reach, which is in the 
    southwest of Westeros. It is the oldest and largest city in Westeros, and it is
    the seat of the Maesters. The only university in Westeros is located in the Citadel.
    A Dragon can not be a Slave! 🐉

    - Oldtown is the largest city of the Reach, and the second largest city in Westeros.
    - Oldtown is ruled by the Hightower family, which is a bannerlord of the Tyrells and
      Tyrells are the overlord of the Hightowers.
    - It is not THE CAPITAL, the capital of the Reach is the Highgarden.
  */

  /* Only 12 books in the series, so no caching needed. Just fetch once when page 
     loads. Much simpler than characters and houses. */
  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true)
      try {
        // Contacting the Citadel's raven network (the API) to retrieve the latest 
        // chronicles. Sometimes the flight is long, but the knowledge is worth the wait.
        const data = await getBooks()
        setAllBooks(data)
        setBooks(data)
      } catch (err) {
        console.error("Citadel error during book retrieval:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchBooks()
  }, [])

  /* 
   * DYNAMIC FILTER OPTIONS
   * -----------------------
   * Sorting through the archives requires mental fortitude.
   * I use useMemo (the Maester's gift) to keep these lists in our active mind,
   * so we don't have to re-read every dusty shelf when the user simply scrolls.
   */
  const authors = useMemo(() => { // Extracts unique author names (George R.R. Martin) from all books for filter dropdown.
    const set = new Set(allBooks.flatMap(b => b.authors));
    return Array.from(set).sort();
  }, [allBooks]);

  const years = useMemo(() => { // Extracts unique publication years for the year filter dropdown. Sorted newest first.
    const set = new Set(allBooks.map(b => new Date(b.released).getFullYear().toString()));
    return Array.from(set).sort((a, b) => b - a);
  }, [allBooks]);

  /* 
   * FILTER & SEARCH SCORING
   * -----------------------
   * Logic to allow users to quickly find a specific tome or anthology.
   */
  const filteredResults = useMemo(() => { // Filters by author and year, then ranks search matches against title and author names.
    const query = search.toLowerCase().trim();
    const terms = query.split(/\s+/).filter(t => t.length > 0);

    return allBooks
      .map(book => {
        // Apply Authors & Year Filters
        if (filters.author && !book.authors.includes(filters.author)) return null;
        if (filters.year && new Date(book.released).getFullYear().toString() !== filters.year) return null;

        // If no search query, return the book with a score of 0
        if (!query) return { ...book, score: 0 };

        // Convert the book title and author to lowercase for case-insensitive matching
        const title = book.name.toLowerCase();
        const authorStr = book.authors.join(' ').toLowerCase();

        let score = 0;
        // Exact title match gets top priority
        if (title === query) score += 1000;
        else if (title.startsWith(query)) score += 500;

        // Basic term matching
        const allTermsMatch = terms.every(term =>
          title.includes(term) || authorStr.includes(term)
        );

        // If not all terms match, return null
        if (!allTermsMatch) return null;

        // Add points for each term that matches
        score += 100; // Base score for matching all terms
        terms.forEach(term => { // Add 50 points for each term that matches
          if (title.includes(` ${term}`) || title.startsWith(term)) score += 50;
        });

        return { ...book, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  }, [search, allBooks, filters]);

  /* Handler to record filter selection changes */
  const handleFilterChange = (name, value) => { // Updates author/year filter state.
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  /* 
   * UPDATE DISPLAY LIST
   * -------------------
   * This effect reacts whenever the search, allBooks, or filteredResults change.
   * 
   * Basically, if there is no search query or filters, it will display all the books
   * sorted alphabetically. Otherwise, it will display the filtered results.
   * 
   * ...and finally, it will update the books state.
   */
  useEffect(() => {
    // Check if there is no search query or filters
    if (!search.trim() && !filters.author && !filters.year) { // If nothing active, just sort alphabetically
      const sortedBaseline = [...allBooks].sort((a, b) => a.name.localeCompare(b.name));
      setBooks(sortedBaseline);
    } else { // Otherwise, display the filtered results
      setBooks(filteredResults || []);
    }
  }, [search, allBooks, filteredResults, filters]);

  // Configuration for the FilterBar dropdowns
  const bookFilterConfig = [ // I have two dropdowns: Author and Year.
    { name: 'author', label: 'All Authors', type: 'select', options: authors },
    { name: 'year', label: 'All Years', type: 'select', options: years },
  ];

  /* Extracts the ID from the record's URL property
     Every record in the archives has a hidden key, a "True Name"
     etched in the URI ink. We extract it to navigate the maze of the Citadel. 
     Every API record has a URL like ".../books/5". This extracts the "5" for routing.
  */
  const getId = (url) => url.split('/').pop()

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">

      {/* PAGE HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-10">
        <div className="flex-1">
          <h1 className="text-5xl font-black mb-4 tracking-tighter uppercase" style={{ color: 'var(--citadel-accent)' }}>📖 The Archives</h1>
          <p className="text-lg max-w-xl font-medium opacity-70" style={{ color: 'var(--citadel-text)' }}>
            The compiled records and histories of the known world, penned by maesters and scholars.
          </p>
        </div>
        <div className="w-full md:w-1/2 lg:w-1/3">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search books..."
          />
        </div>
      </div>

      {/* Filter Controls: Authors and Years */}
      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        config={bookFilterConfig} />

      {/* Search Results Header */}
      <div className="mb-8 flex justify-between items-center">
        <h2 className="text-2xl font-bold" style={{ color: 'var(--citadel-text)' }}>
          {search ? `Search Results (${books.length})` : `All Records`}
        </h2>
      </div>

      {/* Main Content Area */}
      {loading ? (
        // Loading state
        <div className="flex justify-center items-center py-40">
          <div className="animate-spin text-5xl" style={{ color: 'var(--citadel-accent)' }}>📖</div>
        </div>) : books.length === 0 ? (

          // Empty state view
          <div
            className="text-center py-32 rounded-3xl border"
            style={{
              backgroundColor: 'var(--citadel-surface)',
              borderColor: 'var(--citadel-border)'
            }}>

            <div className="text-6xl mb-6 grayscale opacity-40">🕯️</div>
            <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--citadel-accent)' }}>No records found</h3>
            <p className="max-w-sm mx-auto opacity-70" style={{ color: 'var(--citadel-text)' }}>
              The scrolls don't contain any mention of your query. Try a different title or author.
            </p>
            {search && (
              <button
                onClick={() => setSearch('')}
                className="mt-8 font-bold underline transition-opacity hover:opacity-80"
                style={{ color: 'var(--citadel-accent)' }}>
                Clear search archives
              </button>
            )}
          </div>) : (

        // BOOK LIST GRID
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {books.map(book => (
            <Link
              key={book.url}
              to={`/detail/books/${getId(book.url)}`}
              className="flex gap-8 group backdrop-blur-md border p-8 rounded-3xl transition-all hover:-translate-y-2 h-full relative overflow-hidden shadow-lg"
              style={{
                backgroundColor: 'var(--citadel-surface)',
                borderColor: 'var(--citadel-border)',
                boxShadow: 'var(--citadel-shadow)'
              }}>
              {/* 
                  VIRTUAL BOOK COVER 
                  A tribute to the illuminated manuscripts of old. Though we 
                  lack the gold leaf of the Reach, these icons lead the way.
              */}
              <div
                className="flex-shrink-0 w-32 h-48 rounded-xl shadow-2xl flex items-center justify-center text-5xl transition-all border relative z-10"
                style={{
                  backgroundColor: 'var(--citadel-surface-alt)',
                  borderColor: 'var(--citadel-border)'
                }}>📚
                <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent rounded-xl" />
              </div>

              {/* BOOK DETAILS */}
              <div className="flex flex-col justify-center relative z-10">
                <h2
                  className="text-2xl font-black group-hover:opacity-80 transition-colors mb-3 leading-tight tracking-tight"
                  style={{ color: 'var(--citadel-text)' }}
                >
                  {book.name}
                </h2>
                <div className="space-y-2">
                  <p className="text-sm font-medium flex items-center gap-2" style={{ color: 'var(--citadel-text-muted)' }}>
                    <span className="opacity-50">✍️</span> {book.authors.join(', ')}
                  </p>
                  <p className="text-xs font-black uppercase tracking-[0.2em] mt-4" style={{ color: 'var(--citadel-accent)' }}>
                    Released: {new Date(book.released).getFullYear()}
                  </p>
                </div>
              </div>

              {/* Decorative light effect on hover */}
              <div
                className="absolute -bottom-10 -right-10 w-32 h-32 rounded-full blur-3xl transition-all opacity-5"
                style={{ backgroundColor: 'var(--citadel-accent)' }}
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default BooksPage