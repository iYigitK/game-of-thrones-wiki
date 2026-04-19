import { useParams, Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import * as api from '../services/api'

/**
 * DETAIL PAGE
 * -----------
 * A dynamic page that handles Characters, Houses, and Books.
 * 
 * The deep archive - where we reveal everything the Citadel knows about a
 * single character, house, or book.
 * 
 * THE NAME RESOLUTION CHALLENGE:
 * The API doesn't give us names directly for relationships. Instead, it gives
 * URLs. We have to fetch each URL separately to get the actual name. This is 
 * why loading can take a moment - we're chasing references through the archive.
 * 
 * It's like reading a book where every character mention is a footnote that
 * points to another book on another shelf. Tedious, but thorough.
 */

/*
 * RESOLVING THE WEB OF NAMES
 * --------------------------
 * Relationships in Westeros are complicated (understatement of the century).
 * 
 * Example: Arya Stark's father is stored as a URL. We fetch that URL, which
 * returns Ned Stark's full record. Then we extract his name. Same for mother,
 * spouse, allegiances, etc.
 * 
 * Some characters have empty strings for parents (bastards, orphans, or the
 * API just doesn't know). We handle those gracefully with "Not recorded".
 */
function DetailPage() {
  const { type, id } = useParams()
  const navigate = useNavigate()

  /* --- STATE MANAGEMENT --- */
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  /* 
   * This state holds the names of related entities that we resolved from URLs.
   * Example: { father: "Ned Stark", mother: "Catelyn Stark" }
   */
  const [resolvedNames, setResolvedNames] = useState({})

  /* Fetches the full record for one character, house, or book based on URL params.
     Then resolves relationship URLs into actual names (father, mother, lord, etc.). */
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        let result
        // Select the correct API method based on the entity type
        if (type === 'characters') result = await api.getCharacterById(id)
        else if (type === 'houses') result = await api.getHouseById(id)
        else if (type === 'books') result = await api.getBookById(id)
        else throw new Error("Unknown detail type")

        setData(result)

        /* 
         * CONSULTING THE SECRET LEDGERS:
         * The official API often returns URLs instead of names for parents, spouses, etc.
         * I implemented this loop to fetch those names individually so the user 
         * doesn't see "anapioficeandfire.com/api/characters/12".
         */
        const namesToResolve = {}
        if (type === 'characters') {
          // Resolve Father, Mother, and Spouse
          /* Some characters have empty string for father/mother (not null, just "").
             This check prevents trying to fetch a name from an empty URL. */
          if (result.father && result.father !== '')
            namesToResolve.father = await api.fetchNameFromUrl(result.father)
          if (result.mother && result.mother !== '')
            namesToResolve.mother = await api.fetchNameFromUrl(result.mother)
          if (result.spouse && result.spouse !== '')
            namesToResolve.spouse = await api.fetchNameFromUrl(result.spouse)

          // Allegiances are an array of house URLs
          if (result.allegiances?.length > 0) {
            namesToResolve.allegiances = await Promise.all(
              result.allegiances.map(url => api.fetchNameFromUrl(url))
            )
          }
        } else if (type === 'houses') {
          // Resolve House-specific relations
          if (result.overlord) namesToResolve.overlord = await api.fetchNameFromUrl(result.overlord)
          if (result.currentLord) namesToResolve.currentLord = await api.fetchNameFromUrl(result.currentLord)
          if (result.heir) namesToResolve.heir = await api.fetchNameFromUrl(result.heir)
          if (result.founder) namesToResolve.founder = await api.fetchNameFromUrl(result.founder)
        }

        setResolvedNames(namesToResolve)
      } catch (err) {
        console.error("Archive error:", err)
        setError("Failed to fetch details. The Citadel archives might be incomplete.")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [type, id]) // Re-run if ID in URL changes (like clicking a father link)

  /* --- UI LOADERS & ERRORS --- */

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh]">
        <div className="animate-spin text-6xl mb-6">⚔️</div>
        <p className="font-black tracking-widest uppercase animate-pulse" style={{ color: 'var(--citadel-accent)' }}>Consulting the Grand Maester...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <h1 className="text-6xl font-black mb-6 uppercase tracking-tighter" style={{ color: 'var(--citadel-accent)' }}>Valar Morghulis</h1>
        <p className="text-xl mb-12 font-medium opacity-70" style={{ color: 'var(--citadel-text)' }}>{error || "This entity does not exist in our records."}</p>
        <button
          onClick={() => navigate(-1)}
          className="px-8 py-4 text-white rounded-2xl transition-all font-black uppercase tracking-widest shadow-lg"
          style={{
            backgroundColor: 'var(--citadel-accent)',
            boxShadow: 'var(--citadel-shadow)'
          }}
        >
          Return to the Library's main corridors
        </button>
      </div>
    )
  }

  /* 
   * HELPER RENDERER: renderSection
   * Reusable function to display a data section (Titles, Aliases, etc.).
   * Returns null if content is empty/missing, otherwise renders a styled card.
   * Handles both arrays (list of items) and strings (single value). */
  const renderSection = (title, content, icon) => {
    if (!content || (Array.isArray(content) && content.length === 0) || content === "") return null

    return (
      <div className="mb-10 last:mb-0">
        <h3 className="text-xs uppercase tracking-[0.2em] font-black mb-4 flex items-center gap-3" style={{ color: 'var(--citadel-accent)' }}>
          <span className="text-lg opacity-80">{icon}</span> {title}
        </h3>
        <div
          className="backdrop-blur-md border rounded-2xl p-6 shadow-xl"
          style={{
            backgroundColor: 'var(--citadel-surface)',
            borderColor: 'var(--citadel-border)',
            boxShadow: 'var(--citadel-shadow)'
          }}
        >
          {Array.isArray(content) ? (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {content.map((item, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--citadel-accent)', opacity: '0.4' }} />
                  <span className="font-medium opacity-90" style={{ color: 'var(--citadel-text)' }}>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-medium leading-relaxed opacity-90" style={{ color: 'var(--citadel-text)' }}>{content}</p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-24">
      {/* HERO HEADER */}
      <div className="relative h-[400px] w-full flex items-end overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div
            className="absolute inset-0 z-10 transition-all"
            style={{
              background: `linear-gradient(to top, var(--citadel-bg), transparent)`
            }}
          />
          <img
            src="/got_background.webp"
            alt="Westeros"
            className="w-full h-full object-cover grayscale opacity-20 scale-105"
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1519074063912-ad2fe3f5190a?auto=format&fit=crop&q=80&w=2000"
            }}
          />
        </div>

        <div className="relative z-20 max-w-7xl mx-auto w-full px-6 pb-12 animate-fade-in">
          <Link to={`/${type}`} className="hover:opacity-100 mb-6 inline-flex items-center gap-2 transition-all text-xs font-black uppercase tracking-widest group" style={{ color: 'var(--citadel-accent)', opacity: '0.7' }}>
            <span className="group-hover:-translate-x-1 transition-transform">←</span> BACK TO {type.toUpperCase()}
          </Link>
          <h1 className="text-6xl md:text-8xl font-black leading-none tracking-tighter m-0 uppercase drop-shadow-2xl" style={{ color: 'var(--citadel-text)' }}>
            {data.name || data.title || "Unknown"}
          </h1>
          {(data.aliases?.length > 0) && (
            <p className="text-2xl md:text-3xl font-serif italic mt-4 tracking-tight opacity-70" style={{ color: 'var(--citadel-accent)' }}>
              "{data.aliases[0]}"
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 mt-12">

        {/* PROFILE SIDEBAR */}
        <div className="lg:col-span-4 lg:sticky lg:top-8 self-start">
          <div
            className="backdrop-blur-xl border rounded-3xl p-10 shadow-2xl relative overflow-hidden"
            style={{
              backgroundColor: 'var(--citadel-surface)',
              borderColor: 'var(--citadel-border)',
              boxShadow: 'var(--citadel-shadow)'
            }}
          >
            <h2 className="text-2xl font-black mb-8 border-b pb-6 uppercase tracking-widest" style={{ color: 'var(--citadel-text)', borderColor: 'var(--citadel-border)' }}>About</h2>

            <div className="space-y-8">
              {/* RENDERING CHARACTER METADATA */}
              {type === 'characters' && (
                <>
                  {data.gender && (
                    <div>
                      <label className="text-[10px] uppercase font-black tracking-widest block mb-1 opacity-50" style={{ color: 'var(--citadel-text)' }}>Gender</label>
                      <span className="text-xl font-bold" style={{ color: 'var(--citadel-text)' }}>{data.gender}</span>
                    </div>
                  )}
                  {data.culture && (
                    <div>
                      <label className="text-[10px] uppercase font-black tracking-widest block mb-1 opacity-50" style={{ color: 'var(--citadel-text)' }}>Culture</label>
                      <span className="text-xl font-bold" style={{ color: 'var(--citadel-text)' }}>{data.culture}</span>
                    </div>
                  )}
                  {data.born && (
                    <div>
                      <label className="text-[10px] uppercase font-black tracking-widest block mb-1 opacity-50" style={{ color: 'var(--citadel-text)' }}>Born</label>
                      <span className="text-lg font-medium font-serif italic leading-tight block" style={{ color: 'var(--citadel-text)' }}>{data.born}</span>
                    </div>
                  )}
                  {data.died && (
                    <div>
                      <label className="text-[10px] uppercase font-black tracking-widest block mb-1 opacity-50" style={{ color: 'var(--citadel-text)' }}>Died</label>
                      <span className="text-red-500 text-lg font-medium">{data.died}</span>
                    </div>
                  )}
                </>
              )}

              {/* RENDERING HOUSE METADATA */}
              {type === 'houses' && (
                <>
                  {data.region && (
                    <div>
                      <label className="text-[10px] uppercase font-black tracking-widest block mb-1 opacity-50" style={{ color: 'var(--citadel-text)' }}>Region</label>
                      <span className="text-xl font-bold" style={{ color: 'var(--citadel-text)' }}>{data.region}</span>
                    </div>
                  )}
                  {data.words && (
                    <div>
                      <label className="text-[10px] uppercase font-black tracking-widest block mb-1 opacity-50" style={{ color: 'var(--citadel-text)' }}>Words</label>
                      <span className="text-lg font-medium font-serif italic" style={{ color: 'var(--citadel-accent)' }}>"{data.words}"</span>
                    </div>
                  )}
                </>
              )}

              {/* RENDERING BOOK METADATA */}
              {type === 'books' && (
                <>
                  {data.publisher && (
                    <div>
                      <label className="text-[10px] uppercase font-black tracking-widest block mb-1 opacity-50" style={{ color: 'var(--citadel-text)' }}>Publisher</label>
                      <span className="text-xl font-bold" style={{ color: 'var(--citadel-text)' }}>{data.publisher}</span>
                    </div>
                  )}
                  {data.released && (
                    <div>
                      <label className="text-[10px] uppercase font-black tracking-widest block mb-1 opacity-50" style={{ color: 'var(--citadel-text)' }}>Released</label>
                      <span className="text-xl font-bold" style={{ color: 'var(--citadel-text)' }}>{new Date(data.released).toLocaleDateString()}</span>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Visual background glow decor */}
            <div
              className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-5"
              style={{ backgroundColor: 'var(--citadel-accent)' }}
            />
          </div>
        </div>


        {/* DETAILED INFO AREA */}
        <div className="lg:col-span-8 space-y-4">

          {/* CHARACTER-SPECIFIC SECTIONS */}
          {type === 'characters' && (
            <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
              {renderSection("Titles", data.titles, "🛡️")}
              {renderSection("Aliases", data.aliases, "🎭")}

              {/* FAMILY TREE & BONDS SECTIION */}
              <div className="mb-10">
                <h3 className="text-xs uppercase tracking-[0.2em] font-black mb-1 flex items-center gap-3" style={{ color: 'var(--citadel-accent)' }}>
                  <span className="text-lg opacity-80">👪</span> Lineage & Bonds
                </h3>
                {(resolvedNames.father === null && resolvedNames.mother === null) && (
                  <p className="text-[10px] italic mb-4 opacity-50" style={{ color: 'var(--citadel-text)' }}>* Specific lineage records are missing for this character in the public archives.</p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                  {[
                    { label: "Father", val: resolvedNames.father, url: data.father },
                    { label: "Mother", val: resolvedNames.mother, url: data.mother },
                    { label: "Spouse", val: resolvedNames.spouse, url: data.spouse },
                    { label: "Allegiances", val: resolvedNames.allegiances?.join(", "), url: null }
                  ].map((item, i) => {
                    const relationId = item.url ? item.url.split('/').pop() : null;
                    const isNavigableLink = relationId && !isNaN(relationId);

                    return (
                      <div
                        key={i}
                        className="backdrop-blur-md border rounded-2xl p-5 transition-all group/cell shadow-sm"
                        style={{
                          backgroundColor: 'var(--citadel-surface)',
                          borderColor: 'var(--citadel-border)'
                        }}
                      >
                        <p className="text-[10px] uppercase font-black tracking-widest mb-2 opacity-50" style={{ color: 'var(--citadel-text)' }}>{item.label}</p>
                        {isNavigableLink ? (
                          <Link
                            to={`/detail/characters/${relationId}`}
                            className="font-bold hover:opacity-80 transition-all flex items-center gap-2"
                            style={{ color: 'var(--citadel-accent)' }}
                          >
                            {item.val}
                            <span className="text-[10px] opacity-0 group-hover/cell:opacity-100 transition-opacity whitespace-nowrap">↗</span>
                          </Link>
                        ) : (
                          <p className="font-bold" style={{ color: 'var(--citadel-text)' }}>{item.val || "Unknown"}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {renderSection("Media Appearances", data.tvSeries, "📺")}
              {renderSection("Played By", data.playedBy, "🎬")}
            </div>
          )}

          {/* HOUSE-SPECIFIC SECTIONS */}
          {type === 'houses' && (
            <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
              {data.words && renderSection("Words", data.words, "🗣️")}
              {data.coatOfArms && renderSection("Coat of Arms", data.coatOfArms, "🛡️")}

              {/* LEADERSHIP GRID */}
              <div className="mb-10">
                <h3 className="text-xs uppercase tracking-[0.2em] font-black mb-4 flex items-center gap-3" style={{ color: 'var(--citadel-accent)' }}>
                  <span className="text-lg opacity-80">👑</span> Leadership
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { label: "Current Lord", val: resolvedNames.currentLord, url: data.currentLord, type: 'characters' },
                    { label: "Heir", val: resolvedNames.heir, url: data.heir, type: 'characters' },
                    { label: "Overlord", val: resolvedNames.overlord, url: data.overlord, type: 'houses' },
                  ].map((item, i) => {
                    const targetId = item.url ? item.url.split('/').pop() : null;
                    const canLink = targetId && !isNaN(targetId);

                    return (
                      <div
                        key={i}
                        className="backdrop-blur-md border rounded-2xl p-5 transition-all group/cell shadow-sm"
                        style={{
                          backgroundColor: 'var(--citadel-surface)',
                          borderColor: 'var(--citadel-border)'
                        }}
                      >
                        <p className="text-[10px] uppercase font-black tracking-widest mb-2 opacity-50" style={{ color: 'var(--citadel-text)' }}>{item.label}</p>
                        {canLink ? (
                          <Link to={`/detail/${item.type}/${targetId}`} className="font-bold hover:opacity-80 flex items-center gap-2" style={{ color: 'var(--citadel-accent)' }}>
                            {item.val} <span className="text-[10px] opacity-0 group-hover/cell:opacity-100 transition-opacity">↗</span>
                          </Link>
                        ) : (
                          <p className="font-bold" style={{ color: 'var(--citadel-text)' }}>{item.val || "None"}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {renderSection("Titles", data.titles, "📜")}
              {renderSection("Seats", data.seats, "🏰")}
              {renderSection("Ancestral Weapons", data.ancestralWeapons, "⚔️")}
            </div>
          )}

          {/* BOOK-SPECIFIC SECTIONS */}
          {type === 'books' && (
            <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
              {renderSection("Authors", data.authors, "✍️")}
              {renderSection("ISBN", data.isbn, "🔢")}
              {renderSection("Media Type", data.mediaType, "📄")}
              {renderSection("Total Pages", `${data.numberOfPages} pages`, "📖")}
              {renderSection("Characters Record", data.characters?.length > 0 ? `${data.characters.length} characters documented in this volume` : null, "👥")}
            </div>
          )}
        </div>
      </div>

      {/* Hero Fade Animation style */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
      `}</style>
    </div>
  )
}

export default DetailPage