/**
 * Fetch artist tags and album art from Last.fm API
 * 
 * Usage: node --env-file=.env scripts/fetch-lastfm-metadata.js
 * 
 * Requires LAST_FM_API_KEY in .env file
 * Get your API key at: https://www.last.fm/api/account/create
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const DATA_DIR = path.join(__dirname, '..', 'public', 'data');
const METADATA_FILE = path.join(DATA_DIR, 'metadata.json');
const API_KEY = process.env.LAST_FM_API_KEY;
const RATE_LIMIT_MS = 200; // 5 requests per second
const SAVE_INTERVAL = 10; // Save every N items
const MAX_RETRIES = 3;

// Tags to exclude (non-genre tags)
const EXCLUDED_TAGS = new Set([
  'seen live', 'favorites', 'favourite', 'favorite', 'loved',
  'my favorite', 'my favourite', 'check out', 'amazing', 'awesome',
  'beautiful', 'best', 'cool', 'good', 'great', 'love',
  'spotify', 'lastfm', 'under 2000 listeners'
]);

// Decade tags to exclude
const DECADE_PATTERN = /^\d{2}s$|^\d{4}s?$/;

/**
 * Normalize artist name for consistent lookup
 */
function normalizeArtistName(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Normalize album key for lookup
 */
function getAlbumKey(artist, album) {
  return `${normalizeArtistName(artist)}|||${album.toLowerCase().trim()}`;
}

/**
 * Filter and clean tags from Last.fm
 */
function cleanTags(tags) {
  if (!tags || !Array.isArray(tags)) return [];
  
  return tags
    .slice(0, 10) // Take more initially for filtering
    .map(t => t.name?.toLowerCase?.() || '')
    .filter(tag => {
      if (!tag) return false;
      if (EXCLUDED_TAGS.has(tag)) return false;
      if (DECADE_PATTERN.test(tag)) return false;
      if (tag.length < 2 || tag.length > 30) return false;
      return true;
    })
    .slice(0, 5); // Keep top 5 after filtering
}

/**
 * Sleep for specified milliseconds
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Calculate hash of scrobble files for change detection
 */
function calculateScrobbleFilesHash() {
  const files = fs.readdirSync(DATA_DIR)
    .filter(f => f.startsWith('scrobbles-') && f.endsWith('.json'))
    .sort();
  
  const hash = crypto.createHash('sha256');
  for (const file of files) {
    const filePath = path.join(DATA_DIR, file);
    const stats = fs.statSync(filePath);
    hash.update(`${file}:${stats.size}:${stats.mtimeMs}`);
  }
  return hash.digest('hex');
}

/**
 * Fetch with retry and exponential backoff
 */
async function fetchWithRetry(url, retries = MAX_RETRIES) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url);
      
      if (response.status === 429 || response.status === 503) {
        const backoff = Math.pow(2, attempt) * 1000;
        console.log(`  Rate limited, backing off ${backoff}ms...`);
        await sleep(backoff);
        continue;
      }
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.error) {
        if (data.error === 6) {
          // Artist/album not found - not an error, just no data
          return null;
        }
        throw new Error(`API error ${data.error}: ${data.message}`);
      }
      
      return data;
    } catch (err) {
      if (attempt === retries) {
        throw err;
      }
      const backoff = Math.pow(2, attempt) * 500;
      await sleep(backoff);
    }
  }
}

/**
 * Get artist top tags from Last.fm
 */
async function getArtistTags(artistName) {
  const url = new URL('https://ws.audioscrobbler.com/2.0/');
  url.searchParams.set('method', 'artist.gettoptags');
  url.searchParams.set('artist', artistName);
  url.searchParams.set('api_key', API_KEY);
  url.searchParams.set('format', 'json');
  url.searchParams.set('autocorrect', '1');
  
  const data = await fetchWithRetry(url.toString());
  return data?.toptags?.tag || [];
}

/**
 * Get album info (including art) from Last.fm
 */
async function getAlbumInfo(artistName, albumName) {
  const url = new URL('https://ws.audioscrobbler.com/2.0/');
  url.searchParams.set('method', 'album.getinfo');
  url.searchParams.set('artist', artistName);
  url.searchParams.set('album', albumName);
  url.searchParams.set('api_key', API_KEY);
  url.searchParams.set('format', 'json');
  url.searchParams.set('autocorrect', '1');
  
  const data = await fetchWithRetry(url.toString());
  
  if (!data?.album) return null;
  
  // Get medium size image (index 2) or largest available
  const images = data.album.image || [];
  const artUrl = images[2]?.['#text'] || images[images.length - 1]?.['#text'] || null;
  
  return {
    art: artUrl && artUrl.length > 0 ? artUrl : null
  };
}

/**
 * Load existing metadata or create new
 */
function loadMetadata() {
  if (fs.existsSync(METADATA_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(METADATA_FILE, 'utf-8'));
      console.log(`Loaded existing metadata: ${Object.keys(data.artists || {}).length} artists, ${Object.keys(data.albums || {}).length} albums`);
      
      // Initialize progress if missing
      if (!data.progress) {
        data.progress = {
          phase: 'idle',
          scrobbleFilesHash: null,
          artistsCursor: 0,
          albumsCursor: 0,
          pendingArtists: [],
          pendingAlbums: []
        };
      }
      
      return data;
    } catch (err) {
      console.warn('Failed to load existing metadata, starting fresh');
    }
  }
  return {
    version: 2,
    lastUpdated: null,
    progress: {
      phase: 'idle',
      scrobbleFilesHash: null,
      artistsCursor: 0,
      albumsCursor: 0,
      pendingArtists: [],
      pendingAlbums: []
    },
    artists: {},
    albums: {}
  };
}

/**
 * Save metadata to file
 */
function saveMetadata(metadata) {
  metadata.lastUpdated = new Date().toISOString();
  fs.writeFileSync(METADATA_FILE, JSON.stringify(metadata, null, 2));
}

/**
 * Scan all scrobble files for unique artists and albums
 * Filters out already-fetched items and returns sorted arrays
 */
function scanScrobbleFiles(metadata) {
  const files = fs.readdirSync(DATA_DIR)
    .filter(f => f.startsWith('scrobbles-') && f.endsWith('.json'));
  
  console.log(`Found ${files.length} scrobble files`);
  
  const artists = new Map(); // normalized name -> original name
  const albums = new Map();  // key -> { artist, album }
  
  for (const file of files) {
    const filePath = path.join(DATA_DIR, file);
    const scrobbles = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    
    for (const s of scrobbles) {
      if (s.artist) {
        const normalized = normalizeArtistName(s.artist);
        if (!artists.has(normalized)) {
          artists.set(normalized, s.artist);
        }
      }
      
      if (s.artist && s.album) {
        const key = getAlbumKey(s.artist, s.album);
        if (!albums.has(key)) {
          albums.set(key, { artist: s.artist, album: s.album });
        }
      }
    }
  }
  
  console.log(`Found ${artists.size} unique artists, ${albums.size} unique albums`);
  
  // Filter to only new items (not already in metadata)
  const newArtists = [...artists.entries()]
    .filter(([normalized]) => !metadata.artists[normalized])
    .sort((a, b) => a[0].localeCompare(b[0])); // Sort by normalized name
  
  const newAlbums = [...albums.entries()]
    .filter(([key]) => !metadata.albums[key])
    .sort((a, b) => a[0].localeCompare(b[0])); // Sort by key
  
  return { 
    pendingArtists: newArtists,
    pendingAlbums: newAlbums
  };
}

/**
 * Main execution
 */
async function main() {
  if (!API_KEY) {
    console.error('Error: LAST_FM_API_KEY not found in environment');
    console.error('Please create a .env file with your Last.fm API key:');
    console.error('  LAST_FM_API_KEY=your_key_here');
    console.error('\nGet your API key at: https://www.last.fm/api/account/create');
    process.exit(1);
  }
  
  console.log('=== Last.fm Metadata Fetcher ===\n');
  
  // Load existing metadata
  const metadata = loadMetadata();
  
  // Calculate current scrobble files hash
  const currentHash = calculateScrobbleFilesHash();
  
  // Check if we can resume from existing progress
  const canResume = metadata.progress.scrobbleFilesHash === currentHash &&
                     metadata.progress.phase !== 'idle' &&
                     metadata.progress.phase !== 'complete' &&
                     (metadata.progress.pendingArtists.length > 0 || metadata.progress.pendingAlbums.length > 0);
  
  let pendingArtists, pendingAlbums;
  
  if (canResume) {
    console.log(`Resuming from previous run (phase: ${metadata.progress.phase})`);
    console.log(`Artist cursor: ${metadata.progress.artistsCursor}/${metadata.progress.pendingArtists.length}`);
    console.log(`Album cursor: ${metadata.progress.albumsCursor}/${metadata.progress.pendingAlbums.length}`);
    pendingArtists = metadata.progress.pendingArtists;
    pendingAlbums = metadata.progress.pendingAlbums;
  } else {
    if (metadata.progress.scrobbleFilesHash !== currentHash) {
      console.log('Scrobble files changed, re-scanning...');
    }
    
    // Scan for unique artists and albums
    const result = scanScrobbleFiles(metadata);
    pendingArtists = result.pendingArtists;
    pendingAlbums = result.pendingAlbums;
    
    console.log(`\nNew items to fetch: ${pendingArtists.length} artists, ${pendingAlbums.length} albums`);
    
    if (pendingArtists.length === 0 && pendingAlbums.length === 0) {
      console.log('Nothing new to fetch!');
      metadata.progress.phase = 'complete';
      saveMetadata(metadata);
      return;
    }
    
    // Initialize progress
    metadata.progress = {
      phase: 'artists',
      scrobbleFilesHash: currentHash,
      artistsCursor: 0,
      albumsCursor: 0,
      pendingArtists: pendingArtists,
      pendingAlbums: pendingAlbums
    };
    saveMetadata(metadata);
  }
  
  const totalItems = pendingArtists.length + pendingAlbums.length;
  const estimatedMinutes = Math.ceil((totalItems * RATE_LIMIT_MS) / 60000);
  console.log(`Estimated time: ~${estimatedMinutes} minutes\n`);
  
  let errors = 0;
  
  // Fetch artist tags (resume from cursor)
  if (metadata.progress.phase === 'artists') {
    console.log('--- Fetching Artist Tags ---');
    
    for (let i = metadata.progress.artistsCursor; i < pendingArtists.length; i++) {
      const [normalized, originalName] = pendingArtists[i];
      const progress = i + 1;
      
      process.stdout.write(`\r[${progress}/${totalItems}] ${originalName.substring(0, 40).padEnd(40)}`);
      
      try {
        const tags = await getArtistTags(originalName);
        metadata.artists[normalized] = {
          tags: cleanTags(tags)
        };
      } catch (err) {
        errors++;
        metadata.artists[normalized] = { tags: [], error: err.message };
      }
      
      // Update cursor and save periodically
      metadata.progress.artistsCursor = i + 1;
      if ((i + 1) % SAVE_INTERVAL === 0) {
        saveMetadata(metadata);
      }
      
      await sleep(RATE_LIMIT_MS);
    }
    
    // Artists phase complete, transition to albums
    metadata.progress.phase = 'albums';
    saveMetadata(metadata);
    console.log('\n');
  }
  
  // Fetch album art (resume from cursor)
  if (metadata.progress.phase === 'albums') {
    console.log('--- Fetching Album Art ---');
    
    for (let i = metadata.progress.albumsCursor; i < pendingAlbums.length; i++) {
      const [key, { artist, album }] = pendingAlbums[i];
      const progress = pendingArtists.length + i + 1;
      
      process.stdout.write(`\r[${progress}/${totalItems}] ${artist.substring(0, 20)} - ${album.substring(0, 20).padEnd(20)}`);
      
      try {
        const info = await getAlbumInfo(artist, album);
        if (info?.art) {
          metadata.albums[key] = { art: info.art };
        } else {
          metadata.albums[key] = { art: null };
        }
      } catch (err) {
        errors++;
        metadata.albums[key] = { art: null, error: err.message };
      }
      
      // Update cursor and save periodically
      metadata.progress.albumsCursor = i + 1;
      if ((i + 1) % SAVE_INTERVAL === 0) {
        saveMetadata(metadata);
      }
      
      await sleep(RATE_LIMIT_MS);
    }
    
    // All complete
    metadata.progress.phase = 'complete';
    saveMetadata(metadata);
    console.log('\n');
  }
  
  console.log('\n=== Complete ===');
  console.log(`Artists with tags: ${Object.keys(metadata.artists).length}`);
  console.log(`Albums with art: ${Object.values(metadata.albums).filter(a => a.art).length}/${Object.keys(metadata.albums).length}`);
  console.log(`Errors: ${errors}`);
  console.log(`Saved to: ${METADATA_FILE}`);
}

main().catch(err => {
  console.error('\nFatal error:', err);
  process.exit(1);
});
