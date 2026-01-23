import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAggregations } from '../hooks/useAggregations';
import OverviewTab from '../components/tabs/OverviewTab';
import TimeTab from '../components/tabs/TimeTab';
import ArtistsTab from '../components/tabs/ArtistsTab';

/**
 * Main Dashboard page component
 */
export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const { data, loading, error } = useAggregations();

  const tabs = [
    { id: 'overview', label: '📊 Overview' },
    { id: 'time', label: '⏰ Time Patterns' },
    { id: 'artists', label: '🎤 Artists' }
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
        Loading your music history...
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
        Error loading data: {error}
      </div>
    );
  }

  const { summary, yearlyStats, heatmapData, top10ByYear, loyalArtists, timeOfDayData, nightListening } = data;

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
          {summary.years_active} years of listening history • {summary.first_scrobble.utc_time} – {summary.last_scrobble.utc_time}
        </p>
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
          summary={summary} 
          yearlyStats={yearlyStats} 
        />
      )}
      
      {activeTab === 'time' && (
        <TimeTab 
          heatmapData={heatmapData} 
          timeOfDayData={timeOfDayData}
          nightListening={nightListening}
        />
      )}
      
      {activeTab === 'artists' && (
        <ArtistsTab 
          top10ByYear={top10ByYear} 
          loyalArtists={loyalArtists}
          yearlyStats={yearlyStats}
        />
      )}

      {/* Footer */}
      <div style={{
        textAlign: 'center', marginTop: '48px', padding: '24px',
        color: '#666', fontSize: '0.85rem'
      }}>
        <p>Based on {summary.total_scrobbles.toLocaleString()} scrobbles from Last.fm</p>
        <p style={{ marginTop: '8px' }}>
          Click a year in the Artists tab to <Link to="/year/2025" style={{ color: '#d51007' }}>view all scrobbles</Link>
        </p>
      </div>
    </div>
  );
}
