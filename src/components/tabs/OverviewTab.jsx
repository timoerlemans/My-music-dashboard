import { 
  ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, AreaChart,
  BarChart, Bar
} from 'recharts';
import { Link } from 'react-router-dom';
import StatCard from '../ui/StatCard';

// Genre colors for stacked chart
const GENRE_COLORS = {
  // Elektronische subgenres
  'dubstep': '#6B1E78',         // donker paars (donker, woblend)
  'deep house': '#FF4081',      // magenta (warm, soulvol)
  'trance': '#00E5FF',          // cyaan (psychedelisch, uplifting)
  'tech house': '#FF6F00',      // oranje (technisch, groovy)
  'techno': '#7C4DFF',          // paars-blauw (industrieel, hypnotisch)
  'minimal techno': '#455A64',  // blauwgrijs (minimalistisch, donker)
  'drum and bass': '#00BCD4',   // turquoise (snel, energiek)
  'progressive house': '#9C27B0', // paars (melodisch, opbouwend)
  'electro house': '#FF5722',   // diep oranje (festival, energie)
  'electronica': '#BA68C8',     // licht paars (experimentele electronica)
  
  // Rock subgenres
  'indie rock': '#EC407A',      // fel roze (indie rock)
  'alternative rock': '#EF5350', // lichtrood (alternatieve rock)
  'punk rock': '#66BB6A',       // lichtgroen (punk rock)
  'classic rock': '#C62828',    // donkerrood (classic rock)
  'post-rock': '#42A5F5',       // blauw (post-rock)
  
  // Pop subgenres  
  'indie pop': '#F06292',       // roze (indie pop)
  
  // Hardcore/Metal subgenres
  'post-hardcore': '#2196F3',   // blauw (emotioneel, intens)
  'metalcore': '#D32F2F',       // donkerrood (agressief, breakdown)
  'hardcore': '#607D8B',        // blauwgrijs (raw, hard)
  'death metal': '#3F51B5',     // indigo (duister, technisch)
  'thrash metal': '#8B0000',    // donkerrood (snel, agressief)
  'metal': '#B71C1C',           // zeer donkerrood (metal)
  
  // Overige
  'punk': '#4CAF50',            // groen (rebellie, energie)
  'hip-hop': '#FF9800',         // oranje (urban, street)
  'ambient': '#26A69A',         // teal (atmosferisch, rustig)
  'dance': '#AB47BC',           // paars (dance)
  'folk': '#8D6E63',            // bruin (folk)
};

/**
 * Overview tab showing summary stats and yearly volume chart
 * Supports both legacy and new data formats
 */
export default function OverviewTab({ data, legacyData, summary: legacySummary, yearlyStats: legacyYearlyStats }) {
  // Support both new and legacy props
  const summary = legacySummary || legacyData?.summary;
  const yearlyStats = legacyYearlyStats || legacyData?.yearlyStats;
  
  // Get top genres from new data format
  const topGenres = data?.topGenres || [];
  const perYear = data?.perYear || {};
  const availableYears = data?.availableYears || [];
  
  if (!summary || !yearlyStats) {
    return <div style={{ color: '#888' }}>No data available</div>;
  }
  
  // Filter genres to only show those with defined colors
  const displayGenres = topGenres.filter(g => GENRE_COLORS[g.name]);
  
  // Build genre-over-years data for stacked area chart
  const genreOverYears = buildGenreOverYearsData(perYear, availableYears, displayGenres);
  const stats = [
    { label: 'Total Scrobbles', value: summary.total_scrobbles.toLocaleString(), icon: '🎧', color: '#d51007' },
    { label: 'Unique Artists', value: summary.unique_artists.toLocaleString(), icon: '🎤', color: '#1DB954' },
    { label: 'Unique Albums', value: summary.unique_albums.toLocaleString(), icon: '💿', color: '#FFB347' },
    { label: 'Unique Tracks', value: summary.unique_tracks.toLocaleString(), icon: '🎵', color: '#4ECDC4' },
    { label: 'Average Per Day', value: summary.avg_per_day, icon: '📅', color: '#FF6B6B' },
    { label: 'Peak Hour', value: `${summary.peak_hour}:00`, icon: '⏰', color: '#45B7D1' }
  ];

  // Find peak year
  const peakYear = yearlyStats.reduce((max, y) => y.scrobbles > max.scrobbles ? y : max, yearlyStats[0]);
  
  // Find quietest period (lowest consecutive years)
  const minYear = yearlyStats.reduce((min, y) => y.scrobbles < min.scrobbles ? y : min, yearlyStats[0]);

  // Current year (most recent with significant data)
  const currentYear = yearlyStats[yearlyStats.length - 2]; // Skip partial current year

  return (
    <div>
      {/* Stats Grid */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px', marginBottom: '32px'
      }}>
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      {/* Most Played */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '20px', marginBottom: '32px'
      }}>
        <div style={{
          background: 'rgba(255,255,255,0.03)', borderRadius: '16px',
          padding: '24px', border: '1px solid rgba(255,255,255,0.08)'
        }}>
          <h3 style={{ color: '#d51007', marginBottom: '16px', fontSize: '1.1rem' }}>🏆 Most Played Track</h3>
          <p style={{ color: '#fff', fontSize: '1.3rem', fontWeight: '600', margin: '0 0 4px 0' }}>
            {summary.most_played_track?.track || 'N/A'}
          </p>
          <p style={{ color: '#888', margin: '0 0 8px 0' }}>{summary.most_played_track?.artist || ''}</p>
          <span style={{
            background: 'rgba(213, 16, 7, 0.2)', color: '#ff6666',
            padding: '4px 12px', borderRadius: '12px', fontSize: '0.85rem'
          }}>{summary.most_played_track?.plays || 0}× played</span>
        </div>
        <div style={{
          background: 'rgba(255,255,255,0.03)', borderRadius: '16px',
          padding: '24px', border: '1px solid rgba(255,255,255,0.08)'
        }}>
          <h3 style={{ color: '#1DB954', marginBottom: '16px', fontSize: '1.1rem' }}>💿 Most Played Album</h3>
          <p style={{ color: '#fff', fontSize: '1.3rem', fontWeight: '600', margin: '0 0 4px 0' }}>
            {summary.most_played_album?.album || 'N/A'}
          </p>
          <p style={{ color: '#888', margin: '0 0 8px 0' }}>{summary.most_played_album?.artist || ''}</p>
          <span style={{
            background: 'rgba(29, 185, 84, 0.2)', color: '#1DB954',
            padding: '4px 12px', borderRadius: '12px', fontSize: '0.85rem'
          }}>{summary.most_played_album?.plays || 0}× played</span>
        </div>
      </div>

      {/* Yearly Volume Chart */}
      <div style={{
        background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
        padding: '28px', border: '1px solid rgba(255,255,255,0.08)'
      }}>
        <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>📈 Listening Volume by Year</h3>
        <ResponsiveContainer width="100%" height={350}>
          <ComposedChart data={yearlyStats}>
            <defs>
              <linearGradient id="scrobbleGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#d51007" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#d51007" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="year" stroke="#666" />
            <YAxis yAxisId="left" stroke="#666" />
            <YAxis yAxisId="right" orientation="right" stroke="#666" />
            <Tooltip contentStyle={{
              background: 'rgba(20,20,30,0.95)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px'
            }} />
            <Legend />
            <Area yAxisId="left" type="monotone" dataKey="scrobbles" name="Scrobbles" 
              fill="url(#scrobbleGradient)" stroke="#d51007" strokeWidth={2} />
            <Line yAxisId="right" type="monotone" dataKey="unique_artists" name="Unique Artists" 
              stroke="#1DB954" strokeWidth={2} dot={{ fill: '#1DB954', r: 4 }} />
          </ComposedChart>
        </ResponsiveContainer>
        <div style={{
          display: 'flex', justifyContent: 'space-around', marginTop: '20px',
          padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px',
          flexWrap: 'wrap', gap: '16px'
        }}>
          <Link to={`/year/${peakYear.year}`} style={{ textAlign: 'center', textDecoration: 'none' }}>
            <p style={{ color: '#d51007', fontSize: '1.3rem', fontWeight: '600' }}>{peakYear.year}</p>
            <p style={{ color: '#888', fontSize: '0.85rem' }}>Peak year: {peakYear.scrobbles.toLocaleString()} scrobbles</p>
          </Link>
          <Link to={`/year/${minYear.year}`} style={{ textAlign: 'center', textDecoration: 'none' }}>
            <p style={{ color: '#FFB347', fontSize: '1.3rem', fontWeight: '600' }}>{minYear.year}</p>
            <p style={{ color: '#888', fontSize: '0.85rem' }}>Quietest year</p>
          </Link>
          <Link to={`/year/${currentYear.year}`} style={{ textAlign: 'center', textDecoration: 'none' }}>
            <p style={{ color: '#1DB954', fontSize: '1.3rem', fontWeight: '600' }}>{currentYear.year}</p>
            <p style={{ color: '#888', fontSize: '0.85rem' }}>{currentYear.scrobbles.toLocaleString()} scrobbles</p>
          </Link>
        </div>
      </div>

      {/* Genre Over Years Stacked Area Chart */}
      {genreOverYears.length > 0 && displayGenres.length > 0 && (
        <div style={{
          background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
          padding: '28px', border: '1px solid rgba(255,255,255,0.08)', marginTop: '24px'
        }}>
          <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>🎸 Genres Over the Years</h3>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={genreOverYears}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="year" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip 
                contentStyle={{
                  background: 'rgba(20,20,30,0.95)', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px'
                }}
                formatter={(value, name) => [`${value.toLocaleString()} scrobbles`, name]}
              />
              <Legend />
              {displayGenres.map((genre) => (
                <Area 
                  key={genre.name}
                  type="monotone" 
                  dataKey={genre.name}
                  stackId="1"
                  stroke={GENRE_COLORS[genre.name]}
                  fill={GENRE_COLORS[genre.name]}
                  fillOpacity={0.6}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
          
          {/* Top Genres Legend with counts */}
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center', marginTop: '16px'
          }}>
            {displayGenres.map((genre) => (
              <div key={genre.name} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '20px'
              }}>
                <div style={{ 
                  width: '10px', height: '10px', borderRadius: '50%',
                  background: GENRE_COLORS[genre.name]
                }} />
                <span style={{ color: '#ccc', fontSize: '0.85rem' }}>{genre.name}</span>
                <span style={{ color: '#666', fontSize: '0.75rem' }}>{genre.count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Seasons Distribution */}
      {data?.seasons && (
        <div style={{
          background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
          padding: '28px', border: '1px solid rgba(255,255,255,0.08)', marginTop: '24px'
        }}>
          <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>🌸 Listening by Season</h3>
          <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '16px' }}>
            {[
              { name: 'Spring', key: 'spring', emoji: '🌸', color: '#FF69B4' },
              { name: 'Summer', key: 'summer', emoji: '☀️', color: '#FFD700' },
              { name: 'Autumn', key: 'autumn', emoji: '🍂', color: '#FF8C00' },
              { name: 'Winter', key: 'winter', emoji: '❄️', color: '#87CEEB' }
            ].map(season => (
              <div key={season.key} style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '2rem', margin: '0 0 8px 0' }}>{season.emoji}</p>
                <p style={{ color: season.color, fontSize: '1.5rem', fontWeight: '700', margin: 0 }}>
                  {(data.seasons[season.key] || 0).toLocaleString()}
                </p>
                <p style={{ color: '#888', fontSize: '0.85rem' }}>{season.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Build genre-over-years data for stacked area chart
 */
function buildGenreOverYearsData(perYear, years, topGenres) {
  if (!years.length || !topGenres.length) return [];
  
  const genreNames = topGenres.map(g => g.name);
  
  return years.map(year => {
    const yearData = { year };
    const yearGenres = perYear[year]?.topGenres || [];
    
    genreNames.forEach(genreName => {
      const genreData = yearGenres.find(g => g.name === genreName);
      yearData[genreName] = genreData?.count || 0;
    });
    
    return yearData;
  });
}
