import { Link } from 'react-router-dom';
import { 
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip 
} from 'recharts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Year Card component - displays summary for a single year
 * Always visible in the years overview, never hidden by filters
 */
export default function YearCard({ year, data, metadata }) {
  if (!data) {
    return (
      <div style={{
        background: 'rgba(255,255,255,0.03)',
        borderRadius: '16px',
        padding: '20px',
        border: '1px solid rgba(255,255,255,0.08)',
        opacity: 0.5
      }}>
        <h3 style={{ color: '#888', margin: 0 }}>{year}</h3>
        <p style={{ color: '#666', fontSize: '0.9rem' }}>No data available</p>
      </div>
    );
  }

  const { total, uniqueArtists, uniqueAlbums, uniqueTracks, monthlyArray, topArtists, topGenres } = data;

  // Prepare monthly data for mini chart
  const monthlyData = (monthlyArray || []).map((count, i) => ({
    month: MONTHS[i],
    count
  }));

  // Get top 3 artists
  const top3Artists = (topArtists || []).slice(0, 3);

  // Get top 3 genres
  const top3Genres = (topGenres || []).slice(0, 3);

  // Calculate average per day for this year
  const daysInYear = year === new Date().getFullYear() 
    ? Math.floor((new Date() - new Date(year, 0, 1)) / (1000 * 60 * 60 * 24))
    : 365;
  const avgPerDay = daysInYear > 0 ? (total / daysInYear).toFixed(1) : 0;

  return (
    <Link 
      to={`/year/${year}`}
      style={{ textDecoration: 'none' }}
    >
      <div style={{
        background: 'rgba(255,255,255,0.03)',
        borderRadius: '16px',
        padding: '20px',
        border: '1px solid rgba(255,255,255,0.08)',
        transition: 'all 0.3s ease',
        cursor: 'pointer',
        ':hover': {
          background: 'rgba(255,255,255,0.06)',
          borderColor: 'rgba(213, 16, 7, 0.3)'
        }
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
        e.currentTarget.style.borderColor = 'rgba(213, 16, 7, 0.3)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
      >
        {/* Header */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'flex-start',
          marginBottom: '16px'
        }}>
          <div>
            <h3 style={{ 
              color: '#d51007', 
              fontSize: '1.8rem', 
              fontWeight: '700',
              margin: 0,
              lineHeight: 1
            }}>{year}</h3>
            <p style={{ 
              color: '#888', 
              fontSize: '0.85rem',
              margin: '4px 0 0 0'
            }}>
              {avgPerDay}/day avg
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ 
              color: '#fff', 
              fontSize: '1.5rem', 
              fontWeight: '600',
              margin: 0
            }}>
              {total?.toLocaleString()}
            </p>
            <p style={{ color: '#666', fontSize: '0.8rem', margin: 0 }}>scrobbles</p>
          </div>
        </div>

        {/* Stats Row */}
        <div style={{ 
          display: 'flex', 
          gap: '16px', 
          marginBottom: '16px',
          flexWrap: 'wrap'
        }}>
          <div style={{ 
            background: 'rgba(29, 185, 84, 0.15)',
            padding: '8px 12px',
            borderRadius: '8px',
            flex: 1,
            minWidth: '80px'
          }}>
            <p style={{ color: '#1DB954', fontSize: '1.1rem', fontWeight: '600', margin: 0 }}>
              {uniqueArtists?.toLocaleString()}
            </p>
            <p style={{ color: '#888', fontSize: '0.7rem', margin: 0 }}>artists</p>
          </div>
          <div style={{ 
            background: 'rgba(255, 179, 71, 0.15)',
            padding: '8px 12px',
            borderRadius: '8px',
            flex: 1,
            minWidth: '80px'
          }}>
            <p style={{ color: '#FFB347', fontSize: '1.1rem', fontWeight: '600', margin: 0 }}>
              {uniqueAlbums?.toLocaleString()}
            </p>
            <p style={{ color: '#888', fontSize: '0.7rem', margin: 0 }}>albums</p>
          </div>
          <div style={{ 
            background: 'rgba(78, 205, 196, 0.15)',
            padding: '8px 12px',
            borderRadius: '8px',
            flex: 1,
            minWidth: '80px'
          }}>
            <p style={{ color: '#4ECDC4', fontSize: '1.1rem', fontWeight: '600', margin: 0 }}>
              {uniqueTracks?.toLocaleString()}
            </p>
            <p style={{ color: '#888', fontSize: '0.7rem', margin: 0 }}>tracks</p>
          </div>
        </div>

        {/* Mini Monthly Chart */}
        {monthlyData.length > 0 && monthlyData.some(m => m.count > 0) && (
          <div style={{ height: '60px', marginBottom: '16px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id={`gradient-${year}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d51007" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#d51007" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#d51007" 
                  strokeWidth={2}
                  fill={`url(#gradient-${year})`}
                />
                <Tooltip 
                  contentStyle={{
                    background: 'rgba(20,20,30,0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    fontSize: '0.8rem'
                  }}
                  formatter={(value) => [`${value} scrobbles`]}
                  labelFormatter={(label) => label}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Top Artists */}
        {top3Artists.length > 0 && (
          <div style={{ marginBottom: '12px' }}>
            <p style={{ color: '#666', fontSize: '0.75rem', marginBottom: '6px' }}>TOP ARTISTS</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {top3Artists.map((artist, i) => (
                <div key={i} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.85rem'
                }}>
                  <span style={{ 
                    color: i === 0 ? '#fff' : '#aaa',
                    fontWeight: i === 0 ? '600' : '400'
                  }}>
                    {i + 1}. {artist.name}
                  </span>
                  <span style={{ color: '#666', fontSize: '0.75rem' }}>
                    {artist.count}×
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Genres */}
        {top3Genres.length > 0 && (
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {top3Genres.map((genre, i) => (
              <span key={i} style={{
                background: 'rgba(255,255,255,0.08)',
                color: '#888',
                padding: '4px 8px',
                borderRadius: '12px',
                fontSize: '0.7rem'
              }}>
                {genre.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
