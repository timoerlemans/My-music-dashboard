/**
 * Generate aggregations from scrobble data
 * 
 * Usage: node scripts/generate-aggregations.js
 * 
 * Reads all scrobbles-*.json files and metadata.json,
 * outputs aggregations.generated.json with pre-computed statistics.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const DATA_DIR = path.join(__dirname, '..', 'public', 'data');
const METADATA_FILE = path.join(DATA_DIR, 'metadata-normalized.json');
const OUTPUT_FILE = path.join(DATA_DIR, 'aggregations.generated.json');

// Amsterdam timezone offset (simplified - doesn't handle DST perfectly but close enough)
// CET = UTC+1, CEST = UTC+2
function getAmsterdamOffset(timestamp) {
  const date = new Date(timestamp * 1000);
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const hour = date.getUTCHours();
  const dayOfWeek = date.getUTCDay();
  
  // DST roughly: last Sunday of March to last Sunday of October
  // Simplified: April-October = CEST (+2), November-March = CET (+1)
  if (month >= 3 && month <= 9) {
    // Check edge cases for March and October
    if (month === 3) {
      // March: DST starts last Sunday
      const lastSunday = 31 - ((5 + 31 - 1) % 7); // Approximate
      if (day < lastSunday || (day === lastSunday && hour < 2)) {
        return 1;
      }
    } else if (month === 9) {
      // October: DST ends last Sunday
      const lastSunday = 31 - ((5 + 31 - 1) % 7);
      if (day > lastSunday || (day === lastSunday && hour >= 3)) {
        return 1;
      }
    }
    return 2; // CEST
  }
  return 1; // CET
}

/**
 * Convert UTC timestamp to Amsterdam time components
 */
function toAmsterdamTime(uts) {
  const offset = getAmsterdamOffset(uts);
  const date = new Date((uts + offset * 3600) * 1000);
  
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth(); // 0-11
  const day = date.getUTCDate();
  const dayOfWeek = date.getUTCDay(); // 0=Sunday, 1=Monday, etc.
  const hour = date.getUTCHours();
  
  // Calculate week number (ISO week)
  const jan1 = new Date(Date.UTC(year, 0, 1));
  const daysSinceJan1 = Math.floor((date - jan1) / (24 * 60 * 60 * 1000));
  const week = Math.ceil((daysSinceJan1 + jan1.getUTCDay() + 1) / 7);
  
  return { year, month, day, dayOfWeek, hour, week };
}

/**
 * Get season from month (Northern Hemisphere)
 */
function getSeason(month) {
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
}

/**
 * Get day part from hour
 */
function getDayPart(hour) {
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 24) return 'evening';
  return 'night'; // 0-6
}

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
 * Get album key for metadata lookup
 */
function getAlbumKey(artist, album) {
  return `${normalizeArtistName(artist)}|||${album.toLowerCase().trim()}`;
}

/**
 * Check if two scrobbles are potential duplicates (same track within 30 seconds)
 */
function isPotentialDuplicate(scrobble, prevScrobble) {
  if (!prevScrobble) return false;
  
  const timeDiff = Math.abs(scrobble.uts - prevScrobble.uts);
  if (timeDiff > 30) return false;
  
  return (
    normalizeArtistName(scrobble.artist || '') === normalizeArtistName(prevScrobble.artist || '') &&
    (scrobble.track || '').toLowerCase() === (prevScrobble.track || '').toLowerCase()
  );
}

/**
 * Load metadata file
 */
function loadMetadata() {
  if (fs.existsSync(METADATA_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(METADATA_FILE, 'utf-8'));
    } catch (err) {
      console.warn('Failed to load metadata-normalized.json, continuing without genre data');
    }
  }
  return { artists: {}, albums: {} };
}

/**
 * Load all scrobble files
 */
function loadAllScrobbles() {
  const files = fs.readdirSync(DATA_DIR)
    .filter(f => f.startsWith('scrobbles-') && f.endsWith('.json'))
    .sort();
  
  console.log(`Found ${files.length} scrobble files:`);
  files.forEach(f => console.log(`  - ${f}`));
  
  const allScrobbles = [];
  const yearFiles = [];
  
  for (const file of files) {
    const match = file.match(/scrobbles-(\d{4})\.json/);
    if (!match) continue;
    
    const year = parseInt(match[1]);
    yearFiles.push(year);
    
    const filePath = path.join(DATA_DIR, file);
    const scrobbles = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    
    for (const s of scrobbles) {
      allScrobbles.push({
        ...s,
        _fileYear: year
      });
    }
  }
  
  console.log(`\nLoaded ${allScrobbles.length} total scrobbles from years ${yearFiles[0]}-${yearFiles[yearFiles.length - 1]}`);
  
  return { scrobbles: allScrobbles, years: yearFiles };
}

/**
 * Main aggregation logic
 */
function generateAggregations(scrobbles, metadata, availableYears) {
  console.log('\nGenerating aggregations...');
  
  // Sort by timestamp
  scrobbles.sort((a, b) => a.uts - b.uts);
  
  // Initialize aggregation structures
  const aggregations = {
    version: 2,
    generatedAt: new Date().toISOString(),
    availableYears: availableYears,
    
    // Overall stats
    totalScrobbles: 0,
    uniqueArtists: new Set(),
    uniqueAlbums: new Set(),
    uniqueTracks: new Set(),
    duplicateCount: 0,
    
    // Time-based
    heatmap: {}, // { dayOfWeek: { hour: count } }
    hourly: {},  // { hour: count }
    daily: {},   // { dayOfWeek: count }
    monthly: {}, // { "YYYY-MM": count }
    weekly: {},  // { "YYYY-WW": count }
    
    // Per-year stats
    perYear: {},
    
    // Genre distribution
    genres: {},
    genresPerYear: {},
    
    // Day parts
    dayParts: { morning: 0, afternoon: 0, evening: 0, night: 0 },
    dayPartsPerYear: {},
    
    // Seasons
    seasons: { spring: 0, summer: 0, autumn: 0, winter: 0 },
    
    // Weekend vs weekday
    weekendVsWeekday: { weekend: 0, weekday: 0 },
    weekendVsWeekdayPerYear: {},
    
    // Night owls (00:00-06:00)
    nightOwl: {
      total: 0,
      perYear: {},
      topArtists: {}
    },
    
    // Top artists/albums overall
    topArtists: {},
    topAlbums: {},
    topTracks: {},
    
    // Per-year top lists
    topArtistsPerYear: {},
    topAlbumsPerYear: {},
    
    // Metadata coverage
    coverage: {
      artistsWithTags: 0,
      artistsWithoutTags: 0,
      albumsWithArt: 0,
      albumsWithoutArt: 0
    }
  };
  
  // Initialize heatmap grid
  for (let dow = 0; dow < 7; dow++) {
    aggregations.heatmap[dow] = {};
    for (let hour = 0; hour < 24; hour++) {
      aggregations.heatmap[dow][hour] = 0;
    }
  }
  
  // Initialize hourly/daily
  for (let hour = 0; hour < 24; hour++) {
    aggregations.hourly[hour] = 0;
  }
  for (let dow = 0; dow < 7; dow++) {
    aggregations.daily[dow] = 0;
  }
  
  // Process each scrobble
  let prevScrobble = null;
  const artistTagsChecked = new Set();
  const albumArtChecked = new Set();
  
  for (const scrobble of scrobbles) {
    // Check for duplicate
    if (isPotentialDuplicate(scrobble, prevScrobble)) {
      aggregations.duplicateCount++;
      prevScrobble = scrobble;
      continue; // Skip duplicates
    }
    prevScrobble = scrobble;
    
    aggregations.totalScrobbles++;
    
    // Parse time components
    const time = toAmsterdamTime(scrobble.uts);
    const { year, month, dayOfWeek, hour, week } = time;
    
    // Track unique items
    if (scrobble.artist) aggregations.uniqueArtists.add(normalizeArtistName(scrobble.artist));
    if (scrobble.album) aggregations.uniqueAlbums.add(getAlbumKey(scrobble.artist || '', scrobble.album));
    if (scrobble.track) aggregations.uniqueTracks.add(`${normalizeArtistName(scrobble.artist || '')}|||${scrobble.track.toLowerCase()}`);
    
    // Heatmap
    aggregations.heatmap[dayOfWeek][hour]++;
    aggregations.hourly[hour]++;
    aggregations.daily[dayOfWeek]++;
    
    // Monthly/Weekly
    const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
    const weekKey = `${year}-W${String(week).padStart(2, '0')}`;
    aggregations.monthly[monthKey] = (aggregations.monthly[monthKey] || 0) + 1;
    aggregations.weekly[weekKey] = (aggregations.weekly[weekKey] || 0) + 1;
    
    // Per-year initialization
    if (!aggregations.perYear[year]) {
      aggregations.perYear[year] = {
        total: 0,
        uniqueArtists: new Set(),
        uniqueAlbums: new Set(),
        uniqueTracks: new Set(),
        monthly: {},
        artists: {},
        albums: {}
      };
      aggregations.topArtistsPerYear[year] = {};
      aggregations.topAlbumsPerYear[year] = {};
      aggregations.genresPerYear[year] = {};
      aggregations.dayPartsPerYear[year] = { morning: 0, afternoon: 0, evening: 0, night: 0 };
      aggregations.weekendVsWeekdayPerYear[year] = { weekend: 0, weekday: 0 };
      aggregations.nightOwl.perYear[year] = 0;
    }
    
    const yearData = aggregations.perYear[year];
    yearData.total++;
    
    if (scrobble.artist) {
      yearData.uniqueArtists.add(normalizeArtistName(scrobble.artist));
      yearData.artists[scrobble.artist] = (yearData.artists[scrobble.artist] || 0) + 1;
      aggregations.topArtists[scrobble.artist] = (aggregations.topArtists[scrobble.artist] || 0) + 1;
      aggregations.topArtistsPerYear[year][scrobble.artist] = (aggregations.topArtistsPerYear[year][scrobble.artist] || 0) + 1;
    }
    
    if (scrobble.album) {
      const albumKey = getAlbumKey(scrobble.artist || '', scrobble.album);
      yearData.uniqueAlbums.add(albumKey);
      const albumLabel = `${scrobble.artist} - ${scrobble.album}`;
      yearData.albums[albumLabel] = (yearData.albums[albumLabel] || 0) + 1;
      aggregations.topAlbums[albumLabel] = (aggregations.topAlbums[albumLabel] || 0) + 1;
      aggregations.topAlbumsPerYear[year][albumLabel] = (aggregations.topAlbumsPerYear[year][albumLabel] || 0) + 1;
    }
    
    if (scrobble.track) {
      yearData.uniqueTracks.add(`${normalizeArtistName(scrobble.artist || '')}|||${scrobble.track.toLowerCase()}`);
      const trackLabel = `${scrobble.artist} - ${scrobble.track}`;
      aggregations.topTracks[trackLabel] = (aggregations.topTracks[trackLabel] || 0) + 1;
    }
    
    // Monthly per year
    yearData.monthly[month] = (yearData.monthly[month] || 0) + 1;
    
    // Genres from metadata
    if (scrobble.artist) {
      const normalizedArtist = normalizeArtistName(scrobble.artist);
      const artistMeta = metadata.artists[normalizedArtist];
      
      if (artistMeta?.tags?.length > 0) {
        if (!artistTagsChecked.has(normalizedArtist)) {
          aggregations.coverage.artistsWithTags++;
          artistTagsChecked.add(normalizedArtist);
        }
        
        // Skip generic tags and use more specific ones
        const genericTags = ['electronic', 'rock', 'alternative', 'indie', 'pop', 'house'];
        const specificTags = artistMeta.tags.filter(tag => !genericTags.includes(tag));
        const tagsToCount = specificTags.length > 0 ? specificTags : artistMeta.tags;
        
        // Count all genres/tags (preferring specific over generic)
        for (const genre of tagsToCount) {
          aggregations.genres[genre] = (aggregations.genres[genre] || 0) + 1;
          aggregations.genresPerYear[year][genre] = (aggregations.genresPerYear[year][genre] || 0) + 1;
        }
      } else if (!artistTagsChecked.has(normalizedArtist)) {
        aggregations.coverage.artistsWithoutTags++;
        artistTagsChecked.add(normalizedArtist);
      }
    }
    
    // Album art coverage
    if (scrobble.artist && scrobble.album) {
      const albumKey = getAlbumKey(scrobble.artist, scrobble.album);
      if (!albumArtChecked.has(albumKey)) {
        const albumMeta = metadata.albums[albumKey];
        if (albumMeta?.art) {
          aggregations.coverage.albumsWithArt++;
        } else {
          aggregations.coverage.albumsWithoutArt++;
        }
        albumArtChecked.add(albumKey);
      }
    }
    
    // Day part
    const dayPart = getDayPart(hour);
    aggregations.dayParts[dayPart]++;
    aggregations.dayPartsPerYear[year][dayPart]++;
    
    // Season
    const season = getSeason(month);
    aggregations.seasons[season]++;
    
    // Weekend vs weekday (0=Sunday, 6=Saturday)
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    if (isWeekend) {
      aggregations.weekendVsWeekday.weekend++;
      aggregations.weekendVsWeekdayPerYear[year].weekend++;
    } else {
      aggregations.weekendVsWeekday.weekday++;
      aggregations.weekendVsWeekdayPerYear[year].weekday++;
    }
    
    // Night owl (00:00-06:00)
    if (hour >= 0 && hour < 6) {
      aggregations.nightOwl.total++;
      aggregations.nightOwl.perYear[year]++;
      if (scrobble.artist) {
        aggregations.nightOwl.topArtists[scrobble.artist] = (aggregations.nightOwl.topArtists[scrobble.artist] || 0) + 1;
      }
    }
  }
  
  // Convert Sets to counts and finalize top lists
  aggregations.uniqueArtists = aggregations.uniqueArtists.size;
  aggregations.uniqueAlbums = aggregations.uniqueAlbums.size;
  aggregations.uniqueTracks = aggregations.uniqueTracks.size;
  
  for (const year of Object.keys(aggregations.perYear)) {
    const yearData = aggregations.perYear[year];
    yearData.uniqueArtists = yearData.uniqueArtists.size;
    yearData.uniqueAlbums = yearData.uniqueAlbums.size;
    yearData.uniqueTracks = yearData.uniqueTracks.size;
    
    // Convert monthly object to sorted array
    yearData.monthlyArray = [];
    for (let m = 0; m < 12; m++) {
      yearData.monthlyArray.push(yearData.monthly[m] || 0);
    }
    delete yearData.monthly;
    
    // Top 10 artists for this year
    yearData.topArtists = Object.entries(yearData.artists)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));
    delete yearData.artists;
    
    // Top 5 albums for this year
    yearData.topAlbums = Object.entries(yearData.albums)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));
    delete yearData.albums;
    
    // Top 5 genres for this year
    yearData.topGenres = Object.entries(aggregations.genresPerYear[year] || {})
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));
  }
  
  // Finalize overall top lists
  aggregations.topArtists = Object.entries(aggregations.topArtists)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50)
    .map(([name, count]) => ({ name, count }));
  
  aggregations.topAlbums = Object.entries(aggregations.topAlbums)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50)
    .map(([name, count]) => ({ name, count }));
  
  aggregations.topTracks = Object.entries(aggregations.topTracks)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50)
    .map(([name, count]) => ({ name, count }));
  
  // Top genres overall
  aggregations.topGenres = Object.entries(aggregations.genres)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([name, count]) => ({ name, count }));
  
  // Night owl top artists
  aggregations.nightOwl.topArtists = Object.entries(aggregations.nightOwl.topArtists)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({ name, count }));
  
  // Clean up intermediate objects
  delete aggregations.topArtistsPerYear;
  delete aggregations.topAlbumsPerYear;
  delete aggregations.genresPerYear;
  
  return aggregations;
}

/**
 * Main execution
 */
function main() {
  console.log('=== Aggregation Generator ===\n');
  
  // Load metadata
  const metadata = loadMetadata();
  console.log(`Metadata: ${Object.keys(metadata.artists).length} artists, ${Object.keys(metadata.albums).length} albums\n`);
  
  // Load scrobbles
  const { scrobbles, years } = loadAllScrobbles();
  
  // Generate aggregations
  const aggregations = generateAggregations(scrobbles, metadata, years);
  
  // Write output
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(aggregations, null, 2));
  
  console.log('\n=== Summary ===');
  console.log(`Total scrobbles: ${aggregations.totalScrobbles.toLocaleString()}`);
  console.log(`Duplicates skipped: ${aggregations.duplicateCount.toLocaleString()}`);
  console.log(`Unique artists: ${aggregations.uniqueArtists.toLocaleString()}`);
  console.log(`Unique albums: ${aggregations.uniqueAlbums.toLocaleString()}`);
  console.log(`Unique tracks: ${aggregations.uniqueTracks.toLocaleString()}`);
  console.log(`Years: ${years.join(', ')}`);
  console.log(`\nMetadata coverage:`);
  console.log(`  Artists with tags: ${aggregations.coverage.artistsWithTags}/${aggregations.coverage.artistsWithTags + aggregations.coverage.artistsWithoutTags}`);
  console.log(`  Albums with art: ${aggregations.coverage.albumsWithArt}/${aggregations.coverage.albumsWithArt + aggregations.coverage.albumsWithoutArt}`);
  console.log(`\nSaved to: ${OUTPUT_FILE}`);
}

main();
