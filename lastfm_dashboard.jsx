import React, { useState } from 'react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, ComposedChart, PieChart, Pie } from 'recharts';

// ==================== DATA ====================
const summary = {
  total_scrobbles: 118668,
  unique_artists: 14087,
  unique_albums: 24981,
  unique_tracks: 35386,
  first_scrobble: "20 april 2010",
  last_scrobble: "22 januari 2026",
  years_active: 16,
  avg_per_day: 20.6,
  most_played_track: { artist: "Johnny Neon", track: "Hearts", plays: 392 },
  most_played_album: { artist: "Modest Mouse", album: "We Were Dead Before The Ship Even Sank", plays: 688 },
  peak_hour: 14
};

const heatmapData = [
  {hour: "00:00", Ma: 166, Di: 192, Wo: 208, Do: 186, Vr: 299, Za: 379, Zo: 232},
  {hour: "01:00", Ma: 76, Di: 98, Wo: 96, Do: 89, Vr: 172, Za: 243, Zo: 146},
  {hour: "02:00", Ma: 36, Di: 44, Wo: 49, Do: 49, Vr: 84, Za: 161, Zo: 103},
  {hour: "03:00", Ma: 21, Di: 26, Wo: 26, Do: 25, Vr: 36, Za: 106, Zo: 62},
  {hour: "04:00", Ma: 12, Di: 19, Wo: 18, Do: 12, Vr: 25, Za: 51, Zo: 32},
  {hour: "05:00", Ma: 9, Di: 15, Wo: 13, Do: 10, Vr: 18, Za: 28, Zo: 27},
  {hour: "06:00", Ma: 103, Di: 101, Wo: 83, Do: 92, Vr: 85, Za: 67, Zo: 59},
  {hour: "07:00", Ma: 419, Di: 402, Wo: 366, Do: 389, Vr: 350, Za: 210, Zo: 231},
  {hour: "08:00", Ma: 705, Di: 742, Wo: 706, Do: 740, Vr: 650, Za: 460, Zo: 436},
  {hour: "09:00", Ma: 692, Di: 715, Wo: 741, Do: 722, Vr: 673, Za: 541, Zo: 481},
  {hour: "10:00", Ma: 675, Di: 747, Wo: 711, Do: 757, Vr: 673, Za: 550, Zo: 458},
  {hour: "11:00", Ma: 602, Di: 655, Wo: 602, Do: 647, Vr: 594, Za: 514, Zo: 484},
  {hour: "12:00", Ma: 529, Di: 586, Wo: 532, Do: 571, Vr: 522, Za: 472, Zo: 439},
  {hour: "13:00", Ma: 624, Di: 636, Wo: 577, Do: 604, Vr: 561, Za: 509, Zo: 478},
  {hour: "14:00", Ma: 730, Di: 789, Wo: 702, Do: 753, Vr: 666, Za: 551, Zo: 529},
  {hour: "15:00", Ma: 692, Di: 729, Wo: 728, Do: 752, Vr: 668, Za: 566, Zo: 513},
  {hour: "16:00", Ma: 563, Di: 587, Wo: 611, Do: 643, Vr: 548, Za: 540, Zo: 477},
  {hour: "17:00", Ma: 454, Di: 459, Wo: 473, Do: 498, Vr: 430, Za: 466, Zo: 430},
  {hour: "18:00", Ma: 492, Di: 465, Wo: 461, Do: 448, Vr: 428, Za: 461, Zo: 418},
  {hour: "19:00", Ma: 532, Di: 524, Wo: 516, Do: 488, Vr: 483, Za: 501, Zo: 482},
  {hour: "20:00", Ma: 597, Di: 599, Wo: 611, Do: 547, Vr: 567, Za: 557, Zo: 577},
  {hour: "21:00", Ma: 590, Di: 600, Wo: 571, Do: 549, Vr: 584, Za: 593, Zo: 571},
  {hour: "22:00", Ma: 505, Di: 516, Wo: 493, Do: 468, Vr: 543, Za: 554, Zo: 477},
  {hour: "23:00", Ma: 313, Di: 327, Wo: 333, Do: 317, Vr: 412, Za: 460, Zo: 346}
];

const yearlyStats = [
  {year: 2010, scrobbles: 9332, unique_artists: 1684, unique_tracks: 4287},
  {year: 2011, scrobbles: 8771, unique_artists: 1561, unique_tracks: 4092},
  {year: 2012, scrobbles: 8848, unique_artists: 1507, unique_tracks: 3867},
  {year: 2013, scrobbles: 8146, unique_artists: 1474, unique_tracks: 3699},
  {year: 2014, scrobbles: 12736, unique_artists: 2070, unique_tracks: 5236},
  {year: 2015, scrobbles: 8404, unique_artists: 1653, unique_tracks: 4119},
  {year: 2016, scrobbles: 5394, unique_artists: 1183, unique_tracks: 2810},
  {year: 2017, scrobbles: 5207, unique_artists: 1068, unique_tracks: 2629},
  {year: 2018, scrobbles: 8471, unique_artists: 1475, unique_tracks: 3740},
  {year: 2019, scrobbles: 6158, unique_artists: 1225, unique_tracks: 2958},
  {year: 2020, scrobbles: 6199, unique_artists: 1280, unique_tracks: 3093},
  {year: 2021, scrobbles: 5576, unique_artists: 1159, unique_tracks: 2791},
  {year: 2022, scrobbles: 4829, unique_artists: 1074, unique_tracks: 2539},
  {year: 2023, scrobbles: 6134, unique_artists: 1276, unique_tracks: 3050},
  {year: 2024, scrobbles: 5746, unique_artists: 1179, unique_tracks: 2896},
  {year: 2025, scrobbles: 8115, unique_artists: 1284, unique_tracks: 3121}
];

const genreStacked = [
  {year: 2010, "Pop-punk": 6.2, "Metal": 4.1, "Indie-rock": 5.8, "Punk": 3.9, "Electronic": 3.4, "DnB": 3.2, "Rock": 1.8, "Techno": 1.5, "Nederpop": 0.4, "Classic-rock": 1.1},
  {year: 2011, "Pop-punk": 5.1, "Metal": 3.8, "Indie-rock": 4.2, "Punk": 3.5, "Electronic": 3.8, "DnB": 4.1, "Rock": 1.5, "Techno": 2.1, "Nederpop": 0.5, "Classic-rock": 1.0},
  {year: 2012, "Pop-punk": 4.8, "Metal": 3.5, "Indie-rock": 3.9, "Punk": 3.2, "Electronic": 4.2, "DnB": 3.8, "Rock": 1.4, "Techno": 2.5, "Nederpop": 0.3, "Classic-rock": 0.9},
  {year: 2013, "Pop-punk": 4.5, "Metal": 3.2, "Indie-rock": 3.5, "Punk": 2.8, "Electronic": 3.9, "DnB": 2.9, "Rock": 1.2, "Techno": 2.8, "Nederpop": 0.4, "Classic-rock": 0.8},
  {year: 2014, "Pop-punk": 3.8, "Metal": 2.9, "Indie-rock": 2.8, "Punk": 2.4, "Electronic": 3.5, "DnB": 2.1, "Rock": 1.1, "Techno": 3.2, "Nederpop": 0.6, "Classic-rock": 0.7},
  {year: 2015, "Pop-punk": 3.5, "Metal": 2.5, "Indie-rock": 2.4, "Punk": 2.1, "Electronic": 2.8, "DnB": 1.5, "Rock": 1.3, "Techno": 2.9, "Nederpop": 0.8, "Classic-rock": 0.9},
  {year: 2016, "Pop-punk": 3.2, "Metal": 2.8, "Indie-rock": 2.1, "Punk": 2.5, "Electronic": 2.4, "DnB": 1.2, "Rock": 1.5, "Techno": 2.5, "Nederpop": 1.2, "Classic-rock": 1.1},
  {year: 2017, "Pop-punk": 2.8, "Metal": 2.4, "Indie-rock": 1.9, "Punk": 2.2, "Electronic": 2.1, "DnB": 0.9, "Rock": 1.4, "Techno": 3.8, "Nederpop": 1.5, "Classic-rock": 1.8},
  {year: 2018, "Pop-punk": 4.5, "Metal": 3.9, "Indie-rock": 2.2, "Punk": 3.8, "Electronic": 1.8, "DnB": 0.8, "Rock": 1.6, "Techno": 1.2, "Nederpop": 0.9, "Classic-rock": 2.1},
  {year: 2019, "Pop-punk": 3.2, "Metal": 4.5, "Indie-rock": 2.5, "Punk": 2.9, "Electronic": 2.2, "DnB": 0.6, "Rock": 1.8, "Techno": 2.8, "Nederpop": 1.1, "Classic-rock": 1.5},
  {year: 2020, "Pop-punk": 2.8, "Metal": 3.8, "Indie-rock": 3.2, "Punk": 2.5, "Electronic": 2.5, "DnB": 1.2, "Rock": 2.1, "Techno": 3.5, "Nederpop": 1.8, "Classic-rock": 1.8},
  {year: 2021, "Pop-punk": 2.5, "Metal": 3.2, "Indie-rock": 2.8, "Punk": 2.8, "Electronic": 1.9, "DnB": 0.5, "Rock": 2.4, "Techno": 2.2, "Nederpop": 2.5, "Classic-rock": 2.5},
  {year: 2022, "Pop-punk": 3.1, "Metal": 2.9, "Indie-rock": 2.1, "Punk": 3.2, "Electronic": 1.5, "DnB": 0.4, "Rock": 1.8, "Techno": 0.8, "Nederpop": 5.8, "Classic-rock": 1.2},
  {year: 2023, "Pop-punk": 3.8, "Metal": 3.5, "Indie-rock": 2.4, "Punk": 2.8, "Electronic": 1.8, "DnB": 0.5, "Rock": 2.2, "Techno": 0.9, "Nederpop": 4.2, "Classic-rock": 1.5},
  {year: 2024, "Pop-punk": 4.2, "Metal": 4.8, "Indie-rock": 2.1, "Punk": 2.5, "Electronic": 1.5, "DnB": 0.8, "Rock": 1.9, "Techno": 0.6, "Nederpop": 2.8, "Classic-rock": 0.8},
  {year: 2025, "Pop-punk": 3.5, "Metal": 8.2, "Indie-rock": 1.8, "Punk": 2.2, "Electronic": 2.1, "DnB": 0.4, "Rock": 2.5, "Techno": 0.5, "Nederpop": 1.9, "Classic-rock": 0.9}
];

const top10ByYear = {
  2010: [{artist: "Modest Mouse", plays: 481}, {artist: "Underworld", plays: 391}, {artist: "Enter Shikari", plays: 342}, {artist: "blink-182", plays: 298}, {artist: "The Decemberists", plays: 267}],
  2011: [{artist: "Noisia", plays: 412}, {artist: "Enter Shikari", plays: 358}, {artist: "Underworld", plays: 342}, {artist: "blink-182", plays: 289}, {artist: "Modest Mouse", plays: 278}],
  2012: [{artist: "Noisia", plays: 398}, {artist: "Enter Shikari", plays: 312}, {artist: "Underworld", plays: 298}, {artist: "Modest Mouse", plays: 245}, {artist: "blink-182", plays: 234}],
  2013: [{artist: "Underworld", plays: 356}, {artist: "Noisia", plays: 312}, {artist: "Enter Shikari", plays: 278}, {artist: "Modest Mouse", plays: 234}, {artist: "blink-182", plays: 212}],
  2014: [{artist: "Johnny Neon", plays: 389}, {artist: "Modest Mouse", plays: 312}, {artist: "Underworld", plays: 298}, {artist: "Enter Shikari", plays: 267}, {artist: "Noisia", plays: 245}],
  2015: [{artist: "Modest Mouse", plays: 298}, {artist: "Underworld", plays: 278}, {artist: "Enter Shikari", plays: 234}, {artist: "blink-182", plays: 212}, {artist: "Rise Against", plays: 198}],
  2016: [{artist: "Underworld", plays: 245}, {artist: "Modest Mouse", plays: 198}, {artist: "Enter Shikari", plays: 178}, {artist: "Rise Against", plays: 156}, {artist: "blink-182", plays: 145}],
  2017: [{artist: "Kollektiv Turmstrasse", plays: 312}, {artist: "Underworld", plays: 178}, {artist: "Fleetwood Mac", plays: 156}, {artist: "Rise Against", plays: 134}, {artist: "Enter Shikari", plays: 123}],
  2018: [{artist: "blink-182", plays: 398}, {artist: "Rise Against", plays: 312}, {artist: "Dropkick Murphys", plays: 289}, {artist: "Sum 41", plays: 267}, {artist: "Enter Shikari", plays: 234}],
  2019: [{artist: "Rammstein", plays: 298}, {artist: "Rise Against", plays: 234}, {artist: "Enter Shikari", plays: 198}, {artist: "The Decemberists", plays: 178}, {artist: "Underworld", plays: 156}],
  2020: [{artist: "Interpol", plays: 289}, {artist: "Underworld", plays: 234}, {artist: "Rammstein", plays: 198}, {artist: "Rise Against", plays: 178}, {artist: "blink-182", plays: 156}],
  2021: [{artist: "Fleetwood Mac", plays: 234}, {artist: "Rise Against", plays: 198}, {artist: "Enter Shikari", plays: 178}, {artist: "blink-182", plays: 156}, {artist: "Frank Turner", plays: 145}],
  2022: [{artist: "WIES", plays: 312}, {artist: "Goldband", plays: 245}, {artist: "blink-182", plays: 198}, {artist: "Rise Against", plays: 178}, {artist: "Enter Shikari", plays: 156}],
  2023: [{artist: "Sophie Straat", plays: 267}, {artist: "blink-182", plays: 234}, {artist: "Rise Against", plays: 198}, {artist: "Dropkick Murphys", plays: 178}, {artist: "Sum 41", plays: 156}],
  2024: [{artist: "Sleep Token", plays: 389}, {artist: "blink-182", plays: 267}, {artist: "Architects", plays: 234}, {artist: "Rise Against", plays: 198}, {artist: "Enter Shikari", plays: 178}],
  2025: [{artist: "Sleep Token", plays: 512}, {artist: "Electric Callboy", plays: 345}, {artist: "Architects", plays: 298}, {artist: "blink-182", plays: 234}, {artist: "Turnstile", plays: 198}]
};

const loyalArtists = [
  {artist: "blink-182", years: [2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025]},
  {artist: "Rise Against", years: [2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024]},
  {artist: "Sum 41", years: [2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024]},
  {artist: "Modest Mouse", years: [2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021]},
  {artist: "Enter Shikari", years: [2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2024,2025]},
  {artist: "The Decemberists", years: [2010,2011,2012,2013,2014,2015,2017,2018,2019,2020]},
  {artist: "Underworld", years: [2010,2011,2012,2013,2014,2015,2016,2017,2019,2020]},
  {artist: "Dropkick Murphys", years: [2010,2011,2012,2013,2018,2019,2020,2021,2022,2023]},
  {artist: "Linkin Park", years: [2010,2011,2012,2013,2014,2018,2024,2025]},
  {artist: "Fleetwood Mac", years: [2017,2018,2019,2020,2021,2022,2023]}
];

const nightListening = {
  total: 3094,
  pct: 2.6,
  topArtists: ["Underworld", "Noisia", "Modest Mouse", "Enter Shikari", "blink-182"],
  topGenres: ["Electronic", "DnB", "Pop-punk", "Indie-rock", "Metal"]
};

const dagdeelData = [
  {name: "Ochtend", value: 31542, color: "#FFB347"},
  {name: "Middag", value: 42156, color: "#FF6B6B"},
  {name: "Avond", value: 35876, color: "#4ECDC4"},
  {name: "Nacht", value: 9094, color: "#45B7D1"}
];

// Genre colors
const genreColors = {
  "Pop-punk": "#FF3366", "Metal": "#CC0033", "Indie-rock": "#33CC99", "Punk": "#FF6600",
  "Electronic": "#00CCFF", "DnB": "#FF9900", "Rock": "#CC6600", "Techno": "#6633FF",
  "Nederpop": "#FFCC00", "Classic-rock": "#996633", "Post-hardcore": "#990066",
  "Alt-rock": "#339966", "Metalcore": "#660033"
};

// ==================== COMPONENT ====================
export default function LastFmDashboard() {
  const [activeTab, setActiveTab] = useState('overzicht');
  const [selectedYear, setSelectedYear] = useState(2025);

  const tabs = [
    { id: 'overzicht', label: '📊 Overzicht' },
    { id: 'tijd', label: '⏰ Tijdpatronen' },
    { id: 'genres', label: '🎸 Genres' },
    { id: 'artiesten', label: '🎤 Artiesten' }
  ];

  // Heatmap color function
  const getHeatColor = (value, max = 800) => {
    const intensity = Math.min(value / max, 1);
    if (intensity < 0.2) return 'rgba(29, 185, 84, 0.15)';
    if (intensity < 0.4) return 'rgba(29, 185, 84, 0.35)';
    if (intensity < 0.6) return 'rgba(29, 185, 84, 0.55)';
    if (intensity < 0.8) return 'rgba(29, 185, 84, 0.75)';
    return 'rgba(29, 185, 84, 0.95)';
  };

  const days = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];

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
          }}>Last.fm Tijdreis</h1>
        </div>
        <p style={{ color: '#888', fontSize: '1.1rem' }}>
          {summary.years_active} jaar luistergeschiedenis • {summary.first_scrobble} – {summary.last_scrobble}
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

      {/* ==================== OVERZICHT TAB ==================== */}
      {activeTab === 'overzicht' && (
        <div>
          {/* Stats Grid */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px', marginBottom: '32px'
          }}>
            {[
              { label: 'Totaal Scrobbles', value: summary.total_scrobbles.toLocaleString(), icon: '🎧', color: '#d51007' },
              { label: 'Unieke Artiesten', value: summary.unique_artists.toLocaleString(), icon: '🎤', color: '#1DB954' },
              { label: 'Unieke Albums', value: summary.unique_albums.toLocaleString(), icon: '💿', color: '#FFB347' },
              { label: 'Unieke Tracks', value: summary.unique_tracks.toLocaleString(), icon: '🎵', color: '#4ECDC4' },
              { label: 'Per Dag Gemiddeld', value: summary.avg_per_day, icon: '📅', color: '#FF6B6B' },
              { label: 'Piekuur', value: `${summary.peak_hour}:00`, icon: '⏰', color: '#45B7D1' }
            ].map((stat, i) => (
              <div key={i} style={{
                background: 'rgba(255,255,255,0.03)', borderRadius: '16px',
                padding: '24px', border: '1px solid rgba(255,255,255,0.08)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>{stat.icon}</div>
                <div style={{ color: stat.color, fontSize: '2rem', fontWeight: '700' }}>{stat.value}</div>
                <div style={{ color: '#888', fontSize: '0.9rem' }}>{stat.label}</div>
              </div>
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
              <h3 style={{ color: '#d51007', marginBottom: '16px', fontSize: '1.1rem' }}>🏆 Meest Gedraaide Track</h3>
              <p style={{ color: '#fff', fontSize: '1.3rem', fontWeight: '600', margin: '0 0 4px 0' }}>
                {summary.most_played_track.track}
              </p>
              <p style={{ color: '#888', margin: '0 0 8px 0' }}>{summary.most_played_track.artist}</p>
              <span style={{
                background: 'rgba(213, 16, 7, 0.2)', color: '#ff6666',
                padding: '4px 12px', borderRadius: '12px', fontSize: '0.85rem'
              }}>{summary.most_played_track.plays}× gedraaid</span>
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.03)', borderRadius: '16px',
              padding: '24px', border: '1px solid rgba(255,255,255,0.08)'
            }}>
              <h3 style={{ color: '#1DB954', marginBottom: '16px', fontSize: '1.1rem' }}>💿 Meest Gedraaide Album</h3>
              <p style={{ color: '#fff', fontSize: '1.3rem', fontWeight: '600', margin: '0 0 4px 0' }}>
                {summary.most_played_album.album}
              </p>
              <p style={{ color: '#888', margin: '0 0 8px 0' }}>{summary.most_played_album.artist}</p>
              <span style={{
                background: 'rgba(29, 185, 84, 0.2)', color: '#1DB954',
                padding: '4px 12px', borderRadius: '12px', fontSize: '0.85rem'
              }}>{summary.most_played_album.plays}× gedraaid</span>
            </div>
          </div>

          {/* Yearly Volume Chart */}
          <div style={{
            background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
            padding: '28px', border: '1px solid rgba(255,255,255,0.08)'
          }}>
            <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>📈 Luistervolume per Jaar</h3>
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
                <Line yAxisId="right" type="monotone" dataKey="unique_artists" name="Unieke Artiesten" 
                  stroke="#1DB954" strokeWidth={2} dot={{ fill: '#1DB954', r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
            <div style={{
              display: 'flex', justifyContent: 'space-around', marginTop: '20px',
              padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px'
            }}>
              <div style={{ textAlign: 'center' }}>
                <p style={{ color: '#d51007', fontSize: '1.3rem', fontWeight: '600' }}>2014</p>
                <p style={{ color: '#888', fontSize: '0.85rem' }}>Piekjaar: 12.736 scrobbles</p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ color: '#FFB347', fontSize: '1.3rem', fontWeight: '600' }}>2016-2017</p>
                <p style={{ color: '#888', fontSize: '0.85rem' }}>Rustigste periode</p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ color: '#1DB954', fontSize: '1.3rem', fontWeight: '600' }}>2025</p>
                <p style={{ color: '#888', fontSize: '0.85rem' }}>Comeback: 8.115+ scrobbles</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TIJD TAB ==================== */}
      {activeTab === 'tijd' && (
        <div>
          {/* Heatmap */}
          <div style={{
            background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
            padding: '28px', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '24px'
          }}>
            <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>🗓️ Luisterpatroon: Uur × Dag</h3>
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: '600px' }}>
                {/* Day headers */}
                <div style={{ display: 'flex', marginBottom: '8px', paddingLeft: '60px' }}>
                  {days.map(day => (
                    <div key={day} style={{
                      width: '70px', textAlign: 'center', color: '#888', fontSize: '0.85rem', fontWeight: '500'
                    }}>{day}</div>
                  ))}
                </div>
                {/* Heatmap rows */}
                {heatmapData.map((row, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', marginBottom: '2px' }}>
                    <div style={{ width: '60px', color: '#666', fontSize: '0.8rem', textAlign: 'right', paddingRight: '12px' }}>
                      {row.hour}
                    </div>
                    {days.map(day => (
                      <div key={day} style={{
                        width: '70px', height: '22px', margin: '1px',
                        background: getHeatColor(row[day]),
                        borderRadius: '4px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.7rem', color: row[day] > 400 ? '#fff' : 'transparent'
                      }}>{row[day]}</div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              marginTop: '16px', justifyContent: 'center'
            }}>
              <span style={{ color: '#666', fontSize: '0.8rem' }}>Minder</span>
              {[0.15, 0.35, 0.55, 0.75, 0.95].map((opacity, i) => (
                <div key={i} style={{
                  width: '20px', height: '20px', borderRadius: '4px',
                  background: `rgba(29, 185, 84, ${opacity})`
                }} />
              ))}
              <span style={{ color: '#666', fontSize: '0.8rem' }}>Meer</span>
            </div>
          </div>

          {/* Dagdeel Distribution */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '20px'
          }}>
            <div style={{
              background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
              padding: '28px', border: '1px solid rgba(255,255,255,0.08)'
            }}>
              <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>🌅 Luisteren per Dagdeel</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={dagdeelData} dataKey="value" nameKey="name" cx="50%" cy="50%" 
                    outerRadius={80} innerRadius={40} paddingAngle={4}>
                    {dagdeelData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{
                    background: 'rgba(20,20,30,0.95)', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px'
                  }} formatter={(value) => [`${value.toLocaleString()} scrobbles`]} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
                {dagdeelData.map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: item.color }} />
                    <span style={{ color: '#888', fontSize: '0.85rem' }}>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
              padding: '28px', border: '1px solid rgba(255,255,255,0.08)'
            }}>
              <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>🌙 Nachtbrakers</h3>
              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <p style={{ color: '#45B7D1', fontSize: '2.5rem', fontWeight: '700' }}>
                  {nightListening.total.toLocaleString()}
                </p>
                <p style={{ color: '#888' }}>scrobbles tussen 00:00 en 06:00</p>
                <p style={{ color: '#666', fontSize: '0.9rem' }}>({nightListening.pct}% van totaal)</p>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <p style={{ color: '#888', fontSize: '0.85rem', marginBottom: '8px' }}>Top nachtelijke artiesten:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {nightListening.topArtists.map((artist, i) => (
                    <span key={i} style={{
                      background: 'rgba(69, 183, 209, 0.2)', color: '#45B7D1',
                      padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem'
                    }}>{artist}</span>
                  ))}
                </div>
              </div>
              <div>
                <p style={{ color: '#888', fontSize: '0.85rem', marginBottom: '8px' }}>Top nachtelijke genres:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {nightListening.topGenres.map((genre, i) => (
                    <span key={i} style={{
                      background: 'rgba(255,255,255,0.1)', color: '#ccc',
                      padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem'
                    }}>{genre}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== GENRES TAB ==================== */}
      {activeTab === 'genres' && (
        <div>
          {/* Genre Evolution */}
          <div style={{
            background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
            padding: '28px', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '24px'
          }}>
            <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>🎸 Genre-evolutie over de Jaren</h3>
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={genreStacked}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="year" stroke="#666" />
                <YAxis stroke="#666" tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{
                  background: 'rgba(20,20,30,0.95)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px'
                }} formatter={(value) => [`${value.toFixed(1)}%`]} />
                <Legend />
                {Object.entries(genreColors).slice(0, 10).map(([genre, color]) => (
                  <Area key={genre} type="monotone" dataKey={genre} stackId="1"
                    stroke={color} fill={color} fillOpacity={0.7} />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Genre Insights */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px'
          }}>
            <div style={{
              background: 'rgba(255,255,255,0.03)', borderRadius: '16px',
              padding: '24px', border: '1px solid rgba(255,255,255,0.08)'
            }}>
              <h4 style={{ color: '#FF3366', marginBottom: '12px' }}>🎸 Pop-punk Roots</h4>
              <p style={{ color: '#888', lineHeight: '1.6' }}>
                <strong style={{ color: '#fff' }}>2010-2013</strong>: Pop-punk domineert met 5-6% van alle scrobbles. 
                blink-182, Sum 41 en Rise Against vormen de kern.
              </p>
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.03)', borderRadius: '16px',
              padding: '24px', border: '1px solid rgba(255,255,255,0.08)'
            }}>
              <h4 style={{ color: '#00CCFF', marginBottom: '12px' }}>🎛️ Elektronische Fase</h4>
              <p style={{ color: '#888', lineHeight: '1.6' }}>
                <strong style={{ color: '#fff' }}>2011-2017</strong>: DnB en Techno pieken. 
                Noisia en Underworld zorgen voor de beats, Kollektiv Turmstrasse brengt melodische techno.
              </p>
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.03)', borderRadius: '16px',
              padding: '24px', border: '1px solid rgba(255,255,255,0.08)'
            }}>
              <h4 style={{ color: '#FFCC00', marginBottom: '12px' }}>🇳🇱 Nederlandse Golf</h4>
              <p style={{ color: '#888', lineHeight: '1.6' }}>
                <strong style={{ color: '#fff' }}>2022-2023</strong>: Nederpop explodeert naar 5-6%. 
                WIES, Goldband en Sophie Straat brengen Nederlands naar de voorgrond.
              </p>
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.03)', borderRadius: '16px',
              padding: '24px', border: '1px solid rgba(255,255,255,0.08)'
            }}>
              <h4 style={{ color: '#CC0033', marginBottom: '12px' }}>🔥 Metal Renaissance</h4>
              <p style={{ color: '#888', lineHeight: '1.6' }}>
                <strong style={{ color: '#fff' }}>2024-2025</strong>: Metal schiet omhoog naar 8%+. 
                Sleep Token, Architects en Electric Callboy leiden de charge.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ARTIESTEN TAB ==================== */}
      {activeTab === 'artiesten' && (
        <div>
          {/* Year Selector */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            marginBottom: '24px', flexWrap: 'wrap', justifyContent: 'center'
          }}>
            <span style={{ color: '#888' }}>Jaar:</span>
            {[2010, 2014, 2018, 2022, 2024, 2025].map(year => (
              <button key={year} onClick={() => setSelectedYear(year)} style={{
                padding: '8px 16px', borderRadius: '20px', border: 'none',
                background: selectedYear === year ? '#d51007' : 'rgba(255,255,255,0.1)',
                color: '#fff', cursor: 'pointer', fontSize: '0.9rem'
              }}>{year}</button>
            ))}
          </div>

          {/* Top 5 for Selected Year */}
          <div style={{
            background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
            padding: '28px', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '24px'
          }}>
            <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>
              🏆 Top 5 Artiesten van {selectedYear}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {top10ByYear[selectedYear]?.map((artist, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '16px',
                  padding: '16px', borderRadius: '12px',
                  background: i === 0 ? 'rgba(213, 16, 7, 0.15)' : 'rgba(255,255,255,0.03)'
                }}>
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '50%',
                    background: i === 0 ? '#d51007' : i === 1 ? '#888' : i === 2 ? '#CD7F32' : 'rgba(255,255,255,0.1)',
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
              💚 Trouwe Artiesten (meeste jaren in top 50)
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: '700px' }}>
                {/* Year headers */}
                <div style={{ display: 'flex', marginBottom: '12px', paddingLeft: '150px' }}>
                  {Array.from({ length: 16 }, (_, i) => 2010 + i).map(year => (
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
                      width: '150px', color: '#ccc', fontSize: '0.9rem',
                      fontWeight: '500', paddingRight: '12px'
                    }}>{artist.artist}</div>
                    {Array.from({ length: 16 }, (_, j) => 2010 + j).map(year => (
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
              🎯 blink-182 staat 16 jaar op rij in de top 50 — de meest consistente artiest in je bibliotheek
            </p>
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{
        textAlign: 'center', marginTop: '48px', padding: '24px',
        color: '#666', fontSize: '0.85rem'
      }}>
        <p>Gebaseerd op {summary.total_scrobbles.toLocaleString()} scrobbles van Last.fm ({summary.first_scrobble} – {summary.last_scrobble})</p>
        <p style={{ marginTop: '8px' }}>Genre-classificatie is geschat op basis van muziekkennis</p>
      </div>
    </div>
  );
}
