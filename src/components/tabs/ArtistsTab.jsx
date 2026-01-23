import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getRankColor } from '../../utils/colors';

/**
 * Artists tab showing top artists per year and loyal artists
 * Supports both legacy and new data formats
 */
export default function ArtistsTab({ data, legacyData, metadata, top10ByYear: legacyTop10, loyalArtists: legacyLoyal, yearlyStats: legacyYearlyStats }) {
  // Support both new and legacy props
  const top10ByYear = legacyTop10 || legacyData?.top10ByYear || {};
  const loyalArtists = legacyLoyal || legacyData?.loyalArtists || [];
  const yearlyStats = legacyYearlyStats || legacyData?.yearlyStats || [];
  
  const years = Object.keys(top10ByYear).map(Number).sort((a, b) => a - b);
  const [selectedYear, setSelectedYear] = useState(years[years.length - 2] || years[years.length - 1]);

  // Get a sample of years for quick selection
  const quickYears = years.filter((_, i) => i % 4 === 0 || i === years.length - 1);

  return (
    <div>
      {/* Year Selector */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '12px',
        marginBottom: '24px', flexWrap: 'wrap', justifyContent: 'center'
      }}>
        <span style={{ color: '#888' }}>Year:</span>
        {quickYears.map(year => (
          <button key={year} onClick={() => setSelectedYear(year)} style={{
            padding: '8px 16px', borderRadius: '20px', border: 'none',
            background: selectedYear === year ? '#d51007' : 'rgba(255,255,255,0.1)',
            color: '#fff', cursor: 'pointer', fontSize: '0.9rem'
          }}>{year}</button>
        ))}
        <select 
          value={selectedYear} 
          onChange={(e) => setSelectedYear(Number(e.target.value))}
          style={{
            padding: '8px 16px', borderRadius: '20px', border: 'none',
            background: 'rgba(255,255,255,0.1)', color: '#fff', 
            cursor: 'pointer', fontSize: '0.9rem'
          }}
        >
          {years.map(year => (
            <option key={year} value={year} style={{ background: '#1a1a2e' }}>{year}</option>
          ))}
        </select>
      </div>

      {/* Top Artists for Selected Year */}
      <div style={{
        background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
        padding: '28px', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ color: '#fff', fontSize: '1.2rem', margin: 0 }}>
            🏆 Top 10 Artists of {selectedYear}
          </h3>
          <Link to={`/year/${selectedYear}`} style={{
            background: 'rgba(213, 16, 7, 0.2)', color: '#ff6666',
            padding: '8px 16px', borderRadius: '20px', fontSize: '0.85rem',
            textDecoration: 'none'
          }}>View all scrobbles →</Link>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {top10ByYear[selectedYear]?.map((artist, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '16px',
              padding: '16px', borderRadius: '12px',
              background: i === 0 ? 'rgba(213, 16, 7, 0.15)' : 'rgba(255,255,255,0.03)'
            }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '50%',
                background: getRankColor(i),
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: '700', fontSize: '1.1rem'
              }}>{i + 1}</div>
              <div style={{ flex: 1 }}>
                <p style={{ color: '#fff', fontWeight: '600', margin: 0 }}>{artist.artist}</p>
              </div>
              <div style={{
                background: 'rgba(255,255,255,0.1)', padding: '6px 14px',
                borderRadius: '20px', color: '#ccc', fontSize: '0.9rem'
              }}>{artist.plays} plays</div>
            </div>
          ))}
        </div>
      </div>

      {/* Loyal Artists Grid */}
      <div style={{
        background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
        padding: '28px', border: '1px solid rgba(255,255,255,0.08)'
      }}>
        <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>
          💚 Loyal Artists (most years in top 50)
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: '700px' }}>
            {/* Year headers */}
            <div style={{ display: 'flex', marginBottom: '12px', paddingLeft: '180px' }}>
              {years.map(year => (
                <div key={year} style={{
                  width: '38px', textAlign: 'center', color: '#666', fontSize: '0.7rem'
                }}>{year.toString().slice(-2)}</div>
              ))}
            </div>
            {/* Artist rows */}
            {loyalArtists.map((artist, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', marginBottom: '6px',
                padding: '8px', borderRadius: '8px',
                background: i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent'
              }}>
                <div style={{
                  width: '180px', color: '#ccc', fontSize: '0.9rem',
                  fontWeight: '500', paddingRight: '12px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                  <span>{artist.artist}</span>
                  <span style={{ color: '#666', fontSize: '0.75rem' }}>{artist.total_plays}</span>
                </div>
                {years.map(year => (
                  <div key={year} style={{ width: '38px', display: 'flex', justifyContent: 'center' }}>
                    {artist.years.includes(year) ? (
                      <div style={{
                        width: '16px', height: '16px', borderRadius: '4px',
                        background: 'linear-gradient(135deg, #d51007, #ff3333)',
                        boxShadow: '0 2px 8px rgba(213, 16, 7, 0.4)'
                      }} />
                    ) : (
                      <div style={{
                        width: '16px', height: '16px', borderRadius: '4px',
                        background: 'rgba(255,255,255,0.05)'
                      }} />
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <p style={{ color: '#666', fontSize: '0.85rem', marginTop: '16px', textAlign: 'center' }}>
          🎯 {loyalArtists[0]?.artist} has been in the top 50 for {loyalArtists[0]?.years.length} years — the most consistent artist
        </p>
      </div>
    </div>
  );
}
