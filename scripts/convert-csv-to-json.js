import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get CSV file from command line argument
const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('❌ Usage: node convert-csv-to-json.js <path-to-csv-file>');
  console.error('   Example: node convert-csv-to-json.js ../recenttracks.csv');
  process.exit(1);
}

const CSV_FILE = path.resolve(args[0]);
const DATA_DIR = path.join(__dirname, '..', 'public', 'data');

// Verify CSV file exists
if (!fs.existsSync(CSV_FILE)) {
  console.error(`❌ CSV file not found: ${CSV_FILE}`);
  process.exit(1);
}

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Storage for all scrobbles grouped by year
const scrobblesByYear = {};

// Aggregation data structures
const allArtists = new Set();
const allTracks = new Set();
const allAlbums = new Set();
const artistPlayCounts = {}; // { artist: totalPlays }
const artistPlayCountsByYear = {}; // { year: { artist: plays } }
const trackPlayCounts = {}; // { "artist|||track": { artist, track, plays } }
const albumPlayCounts = {}; // { "artist|||album": { artist, album, plays } }
const hourlyTotals = Array(24).fill(0); // Total plays per hour across all days
const heatmap = Array.from({ length: 24 }, () => ({ Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 }));
const timeOfDay = { morning: 0, afternoon: 0, evening: 0, night: 0 };
const nightListeningByYear = {};
const albumsByYear = {}; // { year: Set of "artist|||album" }

let firstScrobble = null;
let lastScrobble = null;
let totalScrobbles = 0;

// Day name mapping
const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Get the time of day segment for a given hour
 * @param {number} hour - Hour of the day (0-23)
 * @returns {string} Time of day segment
 */
function getTimeOfDay(hour) {
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 24) return 'evening';
  return 'night'; // 0-6
}

/**
 * Process a single row from the CSV file
 * @param {Object} row - CSV row object
 */
function processRow(row) {
  const uts = parseInt(row.uts, 10);
  const date = new Date(uts * 1000);
  const year = date.getUTCFullYear();
  const hour = date.getUTCHours();
  const dayOfWeek = dayNames[date.getUTCDay()];

  // Create scrobble object (including MusicBrainz IDs)
  const scrobble = {
    uts: uts,
    utc_time: row.utc_time,
    artist: row.artist,
    artist_mbid: row.artist_mbid || null,
    album: row.album,
    album_mbid: row.album_mbid || null,
    track: row.track,
    track_mbid: row.track_mbid || null
  };

  // Group by year
  if (!scrobblesByYear[year]) {
    scrobblesByYear[year] = [];
  }
  scrobblesByYear[year].push(scrobble);

  // Track first/last scrobble
  if (!firstScrobble || uts < firstScrobble.uts) {
    firstScrobble = { uts, utc_time: row.utc_time };
  }
  if (!lastScrobble || uts > lastScrobble.uts) {
    lastScrobble = { uts, utc_time: row.utc_time };
  }

  // Collect unique items
  allArtists.add(row.artist);
  allTracks.add(`${row.artist}|||${row.track}`);
  if (row.album) allAlbums.add(`${row.artist}|||${row.album}`);

  // Artist play counts (total)
  artistPlayCounts[row.artist] = (artistPlayCounts[row.artist] || 0) + 1;

  // Artist play counts by year
  if (!artistPlayCountsByYear[year]) {
    artistPlayCountsByYear[year] = {};
  }
  artistPlayCountsByYear[year][row.artist] = (artistPlayCountsByYear[year][row.artist] || 0) + 1;

  // Track play counts
  const trackKey = `${row.artist}|||${row.track}`;
  if (!trackPlayCounts[trackKey]) {
    trackPlayCounts[trackKey] = { artist: row.artist, track: row.track, plays: 0 };
  }
  trackPlayCounts[trackKey].plays++;

  // Album play counts
  if (row.album) {
    const albumKey = `${row.artist}|||${row.album}`;
    if (!albumPlayCounts[albumKey]) {
      albumPlayCounts[albumKey] = { artist: row.artist, album: row.album, plays: 0 };
    }
    albumPlayCounts[albumKey].plays++;

    // Track unique albums per year
    if (!albumsByYear[year]) {
      albumsByYear[year] = new Set();
    }
    albumsByYear[year].add(albumKey);
  }

  // Hourly totals for peak hour calculation
  hourlyTotals[hour]++;

  // Heatmap (hour × day of week)
  heatmap[hour][dayOfWeek]++;

  // Time of day distribution
  timeOfDay[getTimeOfDay(hour)]++;

  // Night listening by year (00:00-06:00)
  if (hour >= 0 && hour < 6) {
    if (!nightListeningByYear[year]) {
      nightListeningByYear[year] = 0;
    }
    nightListeningByYear[year]++;
  }

  totalScrobbles++;
}

/**
 * Calculate statistics for each year
 * @returns {Array} Array of yearly stat objects
 */
function calculateYearlyStats() {
  const years = Object.keys(scrobblesByYear).map(Number).sort((a, b) => a - b);
  
  return years.map(year => {
    const scrobbles = scrobblesByYear[year];
    const uniqueArtists = new Set(scrobbles.map(s => s.artist));
    const uniqueTracks = new Set(scrobbles.map(s => `${s.artist}|||${s.track}`));
    const uniqueAlbums = albumsByYear[year] ? albumsByYear[year].size : 0;
    
    return {
      year,
      scrobbles: scrobbles.length,
      unique_artists: uniqueArtists.size,
      unique_tracks: uniqueTracks.size,
      unique_albums: uniqueAlbums
    };
  });
}

/**
 * Calculate top 10 artists for each year
 * @returns {Object} Object mapping year to top 10 artists
 */
function calculateTop10ByYear() {
  const result = {};
  
  for (const year of Object.keys(artistPlayCountsByYear)) {
    const artists = artistPlayCountsByYear[year];
    const sorted = Object.entries(artists)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([artist, plays]) => ({ artist, plays }));
    
    result[year] = sorted;
  }
  
  return result;
}

/**
 * Calculate loyal artists (appear in top 50 for multiple years)
 * @returns {Array} Array of loyal artist objects
 */
function calculateLoyalArtists() {
  const artistYears = {}; // { artist: [years] }
  
  for (const year of Object.keys(artistPlayCountsByYear)) {
    const artists = artistPlayCountsByYear[year];
    const top50 = Object.entries(artists)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 50)
      .map(([artist]) => artist);
    
    for (const artist of top50) {
      if (!artistYears[artist]) {
        artistYears[artist] = [];
      }
      artistYears[artist].push(parseInt(year, 10));
    }
  }
  
  // Filter to artists appearing in 3+ years, sort by number of years
  return Object.entries(artistYears)
    .filter(([, years]) => years.length >= 3)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 20)
    .map(([artist, years]) => ({
      artist,
      years: years.sort((a, b) => a - b),
      total_plays: artistPlayCounts[artist]
    }));
}

/**
 * Calculate night listening statistics (00:00-06:00)
 * @returns {Object} Night listening stats object
 */
function calculateNightListening() {
  const totalNight = Object.values(nightListeningByYear).reduce((a, b) => a + b, 0);
  const peakYear = Object.entries(nightListeningByYear)
    .sort((a, b) => b[1] - a[1])[0];
  
  return {
    total: totalNight,
    percentage: ((totalNight / totalScrobbles) * 100).toFixed(1),
    peak_year: peakYear ? parseInt(peakYear[0], 10) : null,
    peak_year_count: peakYear ? peakYear[1] : 0,
    by_year: nightListeningByYear
  };
}

/**
 * Get the most played track
 * @returns {Object} Most played track object
 */
function getMostPlayedTrack() {
  const sorted = Object.values(trackPlayCounts).sort((a, b) => b.plays - a.plays);
  return sorted[0] || null;
}

/**
 * Get the most played album
 * @returns {Object} Most played album object
 */
function getMostPlayedAlbum() {
  const sorted = Object.values(albumPlayCounts).sort((a, b) => b.plays - a.plays);
  return sorted[0] || null;
}

/**
 * Get the peak listening hour
 * @returns {number} Hour with most plays (0-23)
 */
function getPeakHour() {
  let maxHour = 0;
  let maxPlays = 0;
  for (let h = 0; h < 24; h++) {
    if (hourlyTotals[h] > maxPlays) {
      maxPlays = hourlyTotals[h];
      maxHour = h;
    }
  }
  return maxHour;
}

/**
 * Calculate average scrobbles per day
 * @returns {number} Average scrobbles per day
 */
function getAvgPerDay() {
  const firstDate = new Date(firstScrobble.uts * 1000);
  const lastDate = new Date(lastScrobble.uts * 1000);
  const daysDiff = Math.ceil((lastDate - firstDate) / (1000 * 60 * 60 * 24)) || 1;
  return parseFloat((totalScrobbles / daysDiff).toFixed(1));
}

// Main execution
console.log('🎵 Starting CSV to JSON conversion...\n');

fs.createReadStream(CSV_FILE)
  .pipe(csv())
  .on('data', processRow)
  .on('end', () => {
    console.log(`✅ Parsed ${totalScrobbles.toLocaleString()} scrobbles\n`);

    // Sort scrobbles chronologically within each year
    for (const year of Object.keys(scrobblesByYear)) {
      scrobblesByYear[year].sort((a, b) => a.uts - b.uts);
    }

    // Write per-year JSON files
    const years = Object.keys(scrobblesByYear).map(Number).sort((a, b) => a - b);
    console.log('📁 Writing yearly scrobble files:');
    
    for (const year of years) {
      const filename = path.join(DATA_DIR, `scrobbles-${year}.json`);
      fs.writeFileSync(filename, JSON.stringify(scrobblesByYear[year], null, 2));
      console.log(`   ${year}: ${scrobblesByYear[year].length.toLocaleString()} scrobbles`);
    }

    // Build aggregations
    const aggregations = {
      summary: {
        total_scrobbles: totalScrobbles,
        unique_artists: allArtists.size,
        unique_tracks: allTracks.size,
        unique_albums: allAlbums.size,
        first_scrobble: firstScrobble,
        last_scrobble: lastScrobble,
        years_active: years.length,
        avg_per_day: getAvgPerDay(),
        most_played_track: getMostPlayedTrack(),
        most_played_album: getMostPlayedAlbum(),
        peak_hour: getPeakHour()
      },
      yearlyStats: calculateYearlyStats(),
      heatmapData: heatmap,
      top10ByYear: calculateTop10ByYear(),
      loyalArtists: calculateLoyalArtists(),
      timeOfDayData: [
        { name: 'Morning (06-12)', value: timeOfDay.morning },
        { name: 'Afternoon (12-18)', value: timeOfDay.afternoon },
        { name: 'Evening (18-24)', value: timeOfDay.evening },
        { name: 'Night (00-06)', value: timeOfDay.night }
      ],
      nightListening: calculateNightListening()
    };

    // Write aggregations file
    const aggFilename = path.join(DATA_DIR, 'aggregations.json');
    fs.writeFileSync(aggFilename, JSON.stringify(aggregations, null, 2));
    
    console.log('\n📊 Aggregations saved to data/aggregations.json');
    console.log('\n--- Summary ---');
    console.log(`Total scrobbles: ${totalScrobbles.toLocaleString()}`);
    console.log(`Unique artists: ${allArtists.size.toLocaleString()}`);
    console.log(`Unique tracks: ${allTracks.size.toLocaleString()}`);
    console.log(`Unique albums: ${allAlbums.size.toLocaleString()}`);
    console.log(`Date range: ${firstScrobble.utc_time} → ${lastScrobble.utc_time}`);
    console.log(`Years: ${years.join(', ')}`);
    console.log('\n✨ Done!');
  })
  .on('error', (err) => {
    console.error('❌ Error reading CSV:', err.message);
    process.exit(1);
  });
