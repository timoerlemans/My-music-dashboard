import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useYearScrobbles } from '../hooks/useYearScrobbles';

/**
 * Year detail page showing all scrobbles for a specific year
 */
export default function YearDetail() {
  const { year } = useParams();
  const { scrobbles, loading, error } = useYearScrobbles(year);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all', 'artist', 'album', 'track'

  // Filter and search scrobbles
  const filteredScrobbles = useMemo(() => {
    if (!scrobbles.length) return [];
    
    let filtered = scrobbles;
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(s => 
        s.artist.toLowerCase().includes(query) ||
        s.album.toLowerCase().includes(query) ||
        s.track.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  }, [scrobbles, searchQuery]);

  // Calculate stats for the year
  const stats = useMemo(() => {
    if (!scrobbles.length) return null;
    
    const artists = new Set(scrobbles.map(s => s.artist));
    const tracks = new Set(scrobbles.map(s => `${s.artist}|||${s.track}`));
    const albums = new Set(scrobbles.map(s => `${s.artist}|||${s.album}`).filter(a => !a.endsWith('|||')));
    
    // Top artist
    const artistCounts = {};
    scrobbles.forEach(s => {
      artistCounts[s.artist] = (artistCounts[s.artist] || 0) + 1;
    });
    const topArtist = Object.entries(artistCounts).sort((a, b) => b[1] - a[1])[0];
    
    return {
      total: scrobbles.length,
      uniqueArtists: artists.size,
      uniqueTracks: tracks.size,
      uniqueAlbums: albums.size,
      topArtist: topArtist ? { name: topArtist[0], plays: topArtist[1] } : null
    };
  }, [scrobbles]);

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #0f0f1a 100%)',
        color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif"
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎵</div>
          <p style={{ color: '#888' }}>Loading scrobbles for {year}...</p>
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
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif"
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>❌</div>
          <p style={{ color: '#ff6666' }}>{error}</p>
          <Link to="/" style={{ color: '#d51007', marginTop: '16px', display: 'inline-block' }}>
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #0f0f1a 100%)',
      color: '#fff',
      fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
      padding: '32px',
    }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <Link to="/" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem' }}>
          ← Back to Dashboard
        </Link>
        <h1 style={{
          fontSize: '2.5rem', fontWeight: '700',
          background: 'linear-gradient(135deg, #fff 0%, #d51007 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          margin: '16px 0 8px 0'
        }}>Scrobbles in {year}</h1>
        {stats && (
          <p style={{ color: '#888' }}>
            {stats.total.toLocaleString()} plays • {stats.uniqueArtists} artists • {stats.uniqueTracks} tracks
          </p>
        )}
      </div>

      {/* Stats Cards */}
      {stats && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px', marginBottom: '24px'
        }}>
          <div style={{
            background: 'rgba(255,255,255,0.03)', borderRadius: '12px',
            padding: '20px', border: '1px solid rgba(255,255,255,0.08)', textAlign: 'center'
          }}>
            <div style={{ color: '#d51007', fontSize: '1.8rem', fontWeight: '700' }}>{stats.total.toLocaleString()}</div>
            <div style={{ color: '#888', fontSize: '0.85rem' }}>Scrobbles</div>
          </div>
          <div style={{
            background: 'rgba(255,255,255,0.03)', borderRadius: '12px',
            padding: '20px', border: '1px solid rgba(255,255,255,0.08)', textAlign: 'center'
          }}>
            <div style={{ color: '#1DB954', fontSize: '1.8rem', fontWeight: '700' }}>{stats.uniqueArtists}</div>
            <div style={{ color: '#888', fontSize: '0.85rem' }}>Artists</div>
          </div>
          <div style={{
            background: 'rgba(255,255,255,0.03)', borderRadius: '12px',
            padding: '20px', border: '1px solid rgba(255,255,255,0.08)', textAlign: 'center'
          }}>
            <div style={{ color: '#4ECDC4', fontSize: '1.8rem', fontWeight: '700' }}>{stats.uniqueTracks}</div>
            <div style={{ color: '#888', fontSize: '0.85rem' }}>Tracks</div>
          </div>
          {stats.topArtist && (
            <div style={{
              background: 'rgba(255,255,255,0.03)', borderRadius: '12px',
              padding: '20px', border: '1px solid rgba(255,255,255,0.08)', textAlign: 'center'
            }}>
              <div style={{ color: '#FFB347', fontSize: '1rem', fontWeight: '700' }}>{stats.topArtist.name}</div>
              <div style={{ color: '#888', fontSize: '0.85rem' }}>Top Artist ({stats.topArtist.plays} plays)</div>
            </div>
          )}
        </div>
      )}

      {/* Search and Filter */}
      <div style={{
        display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap'
      }}>
        <input
          type="text"
          placeholder="Search artist, album, or track..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            flex: '1', minWidth: '250px',
            padding: '12px 20px', borderRadius: '25px',
            background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)',
            color: '#fff', fontSize: '0.95rem'
          }}
        />
        <div style={{ color: '#666', alignSelf: 'center' }}>
          {filteredScrobbles.length.toLocaleString()} results
        </div>
      </div>

      {/* Scrobbles List */}
      <div style={{
        background: 'rgba(255,255,255,0.03)', borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 2fr 150px',
          gap: '16px', padding: '16px 20px',
          background: 'rgba(255,255,255,0.05)', fontWeight: '600', fontSize: '0.85rem', color: '#888'
        }}>
          <div>Artist</div>
          <div>Album</div>
          <div>Track</div>
          <div>Time</div>
        </div>
        
        {/* Scrobble rows */}
        <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
          {filteredScrobbles.slice().reverse().map((scrobble, i) => (
            <div key={i} style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr 2fr 150px',
              gap: '16px', padding: '12px 20px',
              borderTop: '1px solid rgba(255,255,255,0.05)',
              background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)'
            }}>
              <div style={{ color: '#1DB954', fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {scrobble.artist}
              </div>
              <div style={{ color: '#888', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {scrobble.album || '—'}
              </div>
              <div style={{ color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {scrobble.track}
              </div>
              <div style={{ color: '#666', fontSize: '0.85rem' }}>
                {scrobble.utc_time}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
