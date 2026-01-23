import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGeneratedAggregations } from '../hooks/useGeneratedAggregations';
import OverviewTab from '../components/tabs/OverviewTab';
import TimeTab from '../components/tabs/TimeTab';
import ArtistsTab from '../components/tabs/ArtistsTab';
import YearCard from '../components/ui/YearCard';

/**
 * Main Dashboard page component with always-visible year overview
 */
export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedDayPart, setSelectedDayPart] = useState('all');
  const { data, metadata, loading, error } = useGeneratedAggregations();

  const tabs = [
    { id: 'overview', label: '📊 Overview' },
    { id: 'time', label: '⏰ Time Patterns' },
    { id: 'artists', label: '🎤 Artists' },
    { id: 'years', label: '📅 All Years' }
  ];

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #0f0f1a 100%)',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.5rem'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎵</div>
          Loading your music history...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #0f0f1a 100%)',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.5rem'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>⚠️</div>
          Error loading data: {error}
        </div>
      </div>
    );
  }

  // Extract data for components
  const years = data.availableYears || [];
  const perYear = data.perYear || {};
  
  // Get unique genres from top genres
  const allGenres = data.topGenres?.map(g => g.name) || [];
  
  // Calculate coverage percentage
  const tagCoverage = data.coverage ? 
    Math.round((data.coverage.artistsWithTags / (data.coverage.artistsWithTags + data.coverage.artistsWithoutTags)) * 100) : 0;
  const artCoverage = data.coverage ?
    Math.round((data.coverage.albumsWithArt / (data.coverage.albumsWithArt + data.coverage.albumsWithoutArt)) * 100) : 0;

  // Transform data for legacy components
  const legacyData = data._legacy || transformToLegacyFormat(data);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #0f0f1a 100%)',
      color: '#fff',
      fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
      padding: '32px',
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginBottom: '8px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #d51007 0%, #ff1a1a 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '28px', boxShadow: '0 4px 20px rgba(213, 16, 7, 0.4)'
          }}>🎵</div>
          <h1 style={{
            fontSize: '2.8rem', fontWeight: '700',
            background: 'linear-gradient(135deg, #fff 0%, #d51007 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            margin: 0
          }}>Tim's Music Through The Years</h1>
        </div>
        <p style={{ color: '#888', fontSize: '1.1rem' }}>
          {years.length} years of listening history • {data.totalScrobbles?.toLocaleString()} scrobbles
        </p>
        
        {/* Data Coverage Indicator */}
        <div style={{ 
          display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '12px',
          flexWrap: 'wrap'
        }}>
          {tagCoverage > 0 && (
            <span style={{
              background: 'rgba(29, 185, 84, 0.2)', color: '#1DB954',
              padding: '4px 12px', borderRadius: '12px', fontSize: '0.8rem'
            }}>
              {tagCoverage}% artists with genre tags
            </span>
          )}
          {artCoverage > 0 && (
            <span style={{
              background: 'rgba(69, 183, 209, 0.2)', color: '#45B7D1',
              padding: '4px 12px', borderRadius: '12px', fontSize: '0.8rem'
            }}>
              {artCoverage}% albums with art
            </span>
          )}
        </div>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex', justifyContent: 'center', gap: '16px',
        marginBottom: '24px', flexWrap: 'wrap'
      }}>
        {/* Genre Filter */}
        {allGenres.length > 0 && (
          <select 
            value={selectedGenre}
            onChange={(e) => setSelectedGenre(e.target.value)}
            style={{
              padding: '8px 16px', borderRadius: '20px', border: 'none',
              background: 'rgba(255,255,255,0.1)', color: '#fff',
              cursor: 'pointer', fontSize: '0.9rem'
            }}
          >
            <option value="all" style={{ background: '#1a1a2e' }}>All Genres</option>
            {allGenres.slice(0, 15).map(genre => (
              <option key={genre} value={genre} style={{ background: '#1a1a2e' }}>{genre}</option>
            ))}
          </select>
        )}
        
        {/* Day Part Filter */}
        <select 
          value={selectedDayPart}
          onChange={(e) => setSelectedDayPart(e.target.value)}
          style={{
            padding: '8px 16px', borderRadius: '20px', border: 'none',
            background: 'rgba(255,255,255,0.1)', color: '#fff',
            cursor: 'pointer', fontSize: '0.9rem'
          }}
        >
          <option value="all" style={{ background: '#1a1a2e' }}>All Day</option>
          <option value="morning" style={{ background: '#1a1a2e' }}>🌅 Morning (6-12)</option>
          <option value="afternoon" style={{ background: '#1a1a2e' }}>☀️ Afternoon (12-18)</option>
          <option value="evening" style={{ background: '#1a1a2e' }}>🌆 Evening (18-24)</option>
          <option value="night" style={{ background: '#1a1a2e' }}>🌙 Night (0-6)</option>
        </select>
      </div>

      {/* Tab Navigation */}
      <div style={{
        display: 'flex', justifyContent: 'center', gap: '8px',
        marginBottom: '32px', flexWrap: 'wrap'
      }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            padding: '12px 24px', borderRadius: '25px', border: 'none',
            background: activeTab === tab.id
              ? 'linear-gradient(135deg, #d51007 0%, #ff3333 100%)'
              : 'rgba(255,255,255,0.08)',
            color: '#fff', fontSize: '0.95rem', fontWeight: '500',
            cursor: 'pointer', transition: 'all 0.3s ease',
            boxShadow: activeTab === tab.id ? '0 4px 15px rgba(213, 16, 7, 0.3)' : 'none'
          }}>{tab.label}</button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <OverviewTab 
          data={data}
          legacyData={legacyData}
        />
      )}
      
      {activeTab === 'time' && (
        <TimeTab 
          data={data}
          legacyData={legacyData}
        />
      )}
      
      {activeTab === 'artists' && (
        <ArtistsTab 
          data={data}
          legacyData={legacyData}
          metadata={metadata}
        />
      )}

      {activeTab === 'years' && (
        <YearsOverview 
          years={years}
          perYear={perYear}
          metadata={metadata}
        />
      )}

      {/* Footer */}
      <div style={{
        textAlign: 'center', marginTop: '48px', padding: '24px',
        color: '#666', fontSize: '0.85rem'
      }}>
        <p>Based on {data.totalScrobbles?.toLocaleString()} scrobbles from Last.fm</p>
        <p style={{ marginTop: '8px' }}>
          {data.duplicateCount > 0 && `${data.duplicateCount} duplicates filtered • `}
          Data generated: {data.generatedAt ? new Date(data.generatedAt).toLocaleDateString() : 'Unknown'}
        </p>
      </div>
    </div>
  );
}

/**
 * Years Overview component - always shows all years
 */
function YearsOverview({ years, perYear, metadata }) {
  // Sort years descending (newest first)
  const sortedYears = [...years].sort((a, b) => b - a);

  return (
    <div>
      <h2 style={{ 
        color: '#fff', marginBottom: '24px', fontSize: '1.5rem',
        textAlign: 'center'
      }}>
        📅 Complete Year Overview
      </h2>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '20px'
      }}>
        {sortedYears.map(year => (
          <YearCard 
            key={year}
            year={year}
            data={perYear[year]}
            metadata={metadata}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Transform new format to legacy format for backward compatibility
 */
function transformToLegacyFormat(data) {
  const years = data.availableYears || [];
  const perYear = data.perYear || {};

  // Build yearlyStats
  const yearlyStats = years.map(year => ({
    year,
    scrobbles: perYear[year]?.total || 0,
    unique_artists: perYear[year]?.uniqueArtists || 0,
    unique_albums: perYear[year]?.uniqueAlbums || 0,
    unique_tracks: perYear[year]?.uniqueTracks || 0
  }));

  // Build top10ByYear
  const top10ByYear = {};
  years.forEach(year => {
    top10ByYear[year] = (perYear[year]?.topArtists || []).map(a => ({
      artist: a.name,
      plays: a.count
    }));
  });

  // Build heatmapData (convert from {dow: {hour: count}} to array)
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dowMap = [6, 0, 1, 2, 3, 4, 5]; // Convert 0=Sun to Mon-first
  const heatmapData = [];
  
  for (let hour = 0; hour < 24; hour++) {
    const row = { hour };
    days.forEach((day, i) => {
      const dow = (i + 1) % 7; // Mon=1, ..., Sun=0
      row[day] = data.heatmap?.[dow]?.[hour] || 0;
    });
    heatmapData.push(row);
  }

  // Build timeOfDayData
  const timeOfDayData = [
    { name: 'Morning', value: data.dayParts?.morning || 0 },
    { name: 'Afternoon', value: data.dayParts?.afternoon || 0 },
    { name: 'Evening', value: data.dayParts?.evening || 0 },
    { name: 'Night', value: data.dayParts?.night || 0 }
  ];

  // Find peak night listening year
  const nightPerYear = data.nightOwl?.perYear || {};
  const peakNightYear = Object.entries(nightPerYear)
    .sort((a, b) => b[1] - a[1])[0];

  const nightListening = {
    total: data.nightOwl?.total || 0,
    percentage: data.totalScrobbles > 0 
      ? ((data.nightOwl?.total || 0) / data.totalScrobbles * 100).toFixed(1)
      : 0,
    peak_year: peakNightYear?.[0] || years[0],
    peak_year_count: peakNightYear?.[1] || 0
  };

  // Build summary
  const summary = {
    total_scrobbles: data.totalScrobbles || 0,
    unique_artists: data.uniqueArtists || 0,
    unique_albums: data.uniqueAlbums || 0,
    unique_tracks: data.uniqueTracks || 0,
    years_active: years.length,
    avg_per_day: years.length > 0 
      ? Math.round((data.totalScrobbles || 0) / (years.length * 365))
      : 0,
    peak_hour: findPeakHour(data.heatmap),
    first_scrobble: { utc_time: `${years[0] || '?'}` },
    last_scrobble: { utc_time: `${years[years.length - 1] || '?'}` },
    most_played_track: data.topTracks?.[0] 
      ? { 
          track: data.topTracks[0].name.split(' - ')[1] || data.topTracks[0].name,
          artist: data.topTracks[0].name.split(' - ')[0],
          plays: data.topTracks[0].count 
        }
      : null,
    most_played_album: data.topAlbums?.[0]
      ? {
          album: data.topAlbums[0].name.split(' - ')[1] || data.topAlbums[0].name,
          artist: data.topAlbums[0].name.split(' - ')[0],
          plays: data.topAlbums[0].count
        }
      : null
  };

  // Build loyalArtists (artists that appear in multiple years' top lists)
  const artistYearMap = new Map();
  years.forEach(year => {
    (perYear[year]?.topArtists || []).forEach((artist, rank) => {
      if (rank < 50) {
        const name = artist.name;
        if (!artistYearMap.has(name)) {
          artistYearMap.set(name, { years: [], totalPlays: 0 });
        }
        artistYearMap.get(name).years.push(year);
        artistYearMap.get(name).totalPlays += artist.count;
      }
    });
  });

  const loyalArtists = [...artistYearMap.entries()]
    .filter(([_, data]) => data.years.length >= 3)
    .sort((a, b) => b[1].years.length - a[1].years.length)
    .slice(0, 15)
    .map(([artist, data]) => ({
      artist,
      years: data.years,
      total_plays: data.totalPlays
    }));

  return {
    summary,
    yearlyStats,
    heatmapData,
    top10ByYear,
    loyalArtists,
    timeOfDayData,
    nightListening
  };
}

/**
 * Find the hour with most scrobbles
 */
function findPeakHour(heatmap) {
  if (!heatmap) return 20;
  
  let maxCount = 0;
  let peakHour = 0;
  
  for (let hour = 0; hour < 24; hour++) {
    let hourTotal = 0;
    for (let dow = 0; dow < 7; dow++) {
      hourTotal += heatmap[dow]?.[hour] || 0;
    }
    if (hourTotal > maxCount) {
      maxCount = hourTotal;
      peakHour = hour;
    }
  }
  
  return peakHour;
}
