/* 
 * CITADEL ARCHIVE SERVICE (API.JS)
 * 
 * This service layer is the heart of the "An API of Ice and Fire" integration.
 * I developed this to handle all network requests to the external GoT database.
 * 
 * Key Features:
 * 1. Automatic Name Resolution: Converts URL links into readable entity names.
 * 2. Maester's Corrections: Manual overrides for missing or incorrect API data.
 * 3. In-memory Caching: Prevents repetitive network calls for the same entity.
 */

import { DRAGONS_DATA } from '../data/dragons';

/* The base URL for the official Game of Thrones API */
const BASE_URL = "https://anapioficeandfire.com/api";

/* 
 * In-memory cache for entity names.
 * Since the API returns links as URLs (like father: "api/characters/123"),
 * I need to fetch those URLs to get the actual names. 
 * This Map stores those names so I don't hit the server twice for the same person.
 */
const nameCache = new Map();

/**
 * fetchNameFromUrl
 * -----------------
 * This is a helper function I wrote to resolve those pesky URL links.
 * It checks the cache first, and if nothing is there, it fetches the data.
 */
export async function fetchNameFromUrl(url) {
  // If the URL is empty or undefined, I return null immediately
  if (!url) return null;

  /* 
   * Maester's trick: Sometimes the API returns a direct name instead of a URL.
   * If it doesn't start with 'http', I assume it's already a name and return it.
   */
  if (!url.startsWith('http')) return url;

  // Check if I've already fetched this name before to save bandwidth
  if (nameCache.has(url)) return nameCache.get(url);

  try {
    // Perform the fetch request
    const response = await fetch(url);
    if (!response.ok) return null;

    // Parse the JSON response
    const data = await response.json();

    /* 
     * Different endpoints have different naming fields. 
     * Characters have 'name', Books have 'title', etc.
     */
    const name = data.name || data.title || data.aliases?.[0] || "Unknown";

    // Save to cache for future use
    nameCache.set(url, name);
    return name;
  } catch (err) {
    // Log the error for debugging during development
    console.error(`Failed to fetch name from ${url}:`, err);
    return null;
  }
}

/**
 * getCharacters
 * --------------
 * Fetches a list of characters with a specific page size for pagination.
 */
export async function getCharacters(page = 1) {
  // I use backticks for template literals to inject the page number
  const response = await fetch(`${BASE_URL}/characters?page=${page}&pageSize=20`);
  if (!response.ok) throw new Error("Failed to fetch characters");
  return response.json();
}

/**
 * MAESTER'S CORRECTIONS
 * ---------------------
 * A very important part of my project! 
 * The "An API of Ice and Fire" has some missing data for main characters 
 * (like parent links for the Stark children).
 * 
 * I manually researched these and created this override layer to fix the "archives."
 */
const MAESTERS_CORRECTIONS = {
  // Stark children lineage (Missing in the public API)
  "148": { father: "https://anapioficeandfire.com/api/characters/339", mother: "https://anapioficeandfire.com/api/characters/232" }, // Arya Stark
  "957": { father: "https://anapioficeandfire.com/api/characters/339", mother: "https://anapioficeandfire.com/api/characters/232" }, // Sansa Stark
  "216": { father: "https://anapioficeandfire.com/api/characters/339", mother: "https://anapioficeandfire.com/api/characters/232" }, // Bran Stark
  "1880": { father: "https://anapioficeandfire.com/api/characters/339", mother: "https://anapioficeandfire.com/api/characters/232" }, // Robb Stark
  "891": { father: "https://anapioficeandfire.com/api/characters/339", mother: "https://anapioficeandfire.com/api/characters/232" }, // Rickon Stark
  "583": { father: "https://anapioficeandfire.com/api/characters/339" }, // Jon Snow (Father is Ned... as far as the public knows!)

  // Eddard Stark & Siblings (Connecting generation 1 to generation 2)
  "339": { father: "https://anapioficeandfire.com/api/characters/887", mother: "Lyarra Stark" }, // Ned Stark
  "191": { father: "https://anapioficeandfire.com/api/characters/887", mother: "Lyarra Stark" }, // Benjen Stark
  "217": { father: "https://anapioficeandfire.com/api/characters/887", mother: "Lyarra Stark" }, // Brandon Stark
  "1675": { father: "https://anapioficeandfire.com/api/characters/887", mother: "Lyarra Stark" }, // Lyanna Stark

  // The Bolton family corrections
  "849": { father: "https://anapioficeandfire.com/api/characters/933", mother: "A miller's wife" }, // Ramsay Snow (Primary ID)
  "1846": { father: "https://anapioficeandfire.com/api/characters/1886", mother: "A miller's wife" }, // Ramsay Snow (Alt record)
  "933": { spouse: "https://anapioficeandfire.com/api/characters/1089" }, // Roose Bolton -> Walda Frey
};


/**
 * getCharacterById
 * ----------------
 * Fetches data for a single person. 
 * This is where I apply the "Maester's Corrections" overrides.
 */
export async function getCharacterById(id) {
  const response = await fetch(`${BASE_URL}/characters/${id}`);
  if (!response.ok) throw new Error("Failed to fetch character");
  const data = await response.json();

  /* 
   * Check if this character ID exists in my manual corrections list.
   * If it does, I merge the official API data with my manual fixes.
   */
  if (MAESTERS_CORRECTIONS[id]) {
    return { ...data, ...MAESTERS_CORRECTIONS[id] };
  }

  return data;
}


/* Search for characters by their exact name */
export async function searchCharacters(name) {
  const response = await fetch(`${BASE_URL}/characters?name=${name}`);
  if (!response.ok) throw new Error("Failed to search characters");
  return response.json();
}


/* 
 * Fetches a list of Great Houses.
 * Houses have regions, words, and ancestral seats.
 */
export async function getHouses(page = 1) {
  const response = await fetch(`${BASE_URL}/houses?page=${page}&pageSize=20`);
  if (!response.ok) throw new Error("Failed to fetch houses");
  return response.json();
}

/* Fetches a specific house by its unique ID */
export async function getHouseById(id) {
  const response = await fetch(`${BASE_URL}/houses/${id}`);
  if (!response.ok) throw new Error("Failed to fetch house");
  return response.json();
}

/**
 * getBooks
 * ---------
 * Fetches all books in the series. 
 * There are fewer than 20 books, so I don't really need pagination here.
 */
export async function getBooks() {
  const response = await fetch(`${BASE_URL}/books`);
  if (!response.ok) throw new Error("Failed to fetch books");
  return response.json();
}

/* Fetches a specific book by its ID */
export async function getBookById(id) {
  const response = await fetch(`${BASE_URL}/books/${id}`);
  if (!response.ok) throw new Error("Failed to fetch book");
  return response.json();
}

/* 
 * Secondary helper for character names.
 * This is a simpler version used in specific components.
 */
export async function getCharacterNameFromUrl(url) {
  if (!url) return 'None'
  const response = await fetch(url)
  if (!response.ok) return 'Unknown'
  const data = await response.json()
  return data.name || 'Unknown'
}

/**
 * THE DRAGON ARCHIVES
 * -------------------
 * Helper functions to access the manually curated dragon records.
 * These mimic the structure of our other API calls for consistency.
 */
export async function getDragons() {
  // I return a promise to match the async nature of the rest of the API
  return DRAGONS_DATA;
}

export async function getDragonById(id) {
  const dragon = DRAGONS_DATA.find(d => d.id === id);
  if (!dragon) throw new Error("Dragon not found in the archives!");
  return dragon;
}
