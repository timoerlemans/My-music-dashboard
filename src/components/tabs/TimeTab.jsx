import { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { getHeatColor, timeOfDayColors } from '../../utils/colors';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Time patterns tab showing heatmap and time of day distribution
 * Supports both legacy and new data formats
 */
export default function TimeTab({ data, legacyData, heatmapData: legacyHeatmap, timeOfDayData: legacyTimeOfDay, nightListening: legacyNight }) {
  // Support both new and legacy props
  const heatmapData = legacyHeatmap || legacyData?.heatmapData;
  const timeOfDayData = legacyTimeOfDay || legacyData?.timeOfDayData;
  const nightListening = legacyNight || legacyData?.nightListening;
  
  // Get weekend vs weekday data from new format
  const weekendVsWeekday = data?.weekendVsWeekday || null;
  const monthly = data?.monthly || {};
  const availableYears = data?.availableYears || [];
  
  // Year selector for calendar heatmap
  const [calendarYear, setCalendarYear] = useState(availableYears[availableYears.length - 2] || availableYears[availableYears.length - 1] || new Date().getFullYear());
  
  if (!heatmapData) {
    return <div style={{ color: '#888' }}>No time data available</div>;
  }
  // Add colors to timeOfDayData
  const coloredTimeOfDayData = timeOfDayData.map(item => ({
    ...item,
    color: timeOfDayColors[item.name] || '#888'
  }));

  return (
    <div>
      {/* Heatmap */}
      <div style={{
        background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
        padding: '28px', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '24px'
      }}>
        <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>🗓️ Listening Pattern: Hour × Day</h3>
        <div style={{ overflowX: 'auto' }}>
          <div style={{ width: '100%', minWidth: '800px' }}>
            {/* Day headers */}
            <div style={{ display: 'flex', marginBottom: '8px', paddingLeft: '60px' }}>
              {days.map(day => (
                <div key={day} style={{
                  flex: 1, textAlign: 'center', color: '#888', fontSize: '0.85rem', fontWeight: '500'
                }}>{day}</div>
              ))}
              <div style={{
                flex: 1, textAlign: 'center', color: '#45B7D1', fontSize: '0.85rem', fontWeight: '500'
              }}>Avg/Hr</div>
            </div>
            {/* Heatmap rows */}
            {heatmapData.map((row, hour) => {
              // Calculate average for this hour across all days
              const hourTotal = days.reduce((sum, day) => sum + (row[day] || 0), 0);
              const hourAvg = Math.round(hourTotal / days.length);
              
              return (
                <div key={hour} style={{ display: 'flex', alignItems: 'center', marginBottom: '2px' }}>
                  <div style={{ width: '60px', color: '#666', fontSize: '0.8rem', textAlign: 'right', paddingRight: '12px' }}>
                    {String(hour).padStart(2, '0')}:00
                  </div>
                  {days.map(day => (
                    <div key={day} style={{
                      flex: 1, height: '22px', margin: '1px',
                      background: getHeatColor(row[day]),
                      borderRadius: '4px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.7rem', color: row[day] > 400 ? '#fff' : 'transparent'
                    }}>{row[day]}</div>
                  ))}
                  <div style={{
                    flex: 1, height: '22px', margin: '1px',
                    background: getHeatColor(hourAvg),
                    borderRadius: '4px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.7rem', color: hourAvg > 400 ? '#fff' : '#45B7D1',
                    fontWeight: '600'
                  }}>{hourAvg}</div>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          marginTop: '16px', justifyContent: 'center'
        }}>
          <span style={{ color: '#666', fontSize: '0.8rem' }}>Less</span>
          {[0.15, 0.35, 0.55, 0.75, 0.95].map((opacity, i) => (
            <div key={i} style={{
              width: '20px', height: '20px', borderRadius: '4px',
              background: `rgba(29, 185, 84, ${opacity})`
            }} />
          ))}
          <span style={{ color: '#666', fontSize: '0.8rem' }}>More</span>
        </div>
      </div>

      {/* Time of Day Distribution */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '20px'
      }}>
        <div style={{
          background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
          padding: '28px', border: '1px solid rgba(255,255,255,0.08)'
        }}>
          <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>🌅 Listening by Time of Day</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={coloredTimeOfDayData} dataKey="value" nameKey="name" cx="50%" cy="50%" 
                outerRadius={80} innerRadius={40} paddingAngle={4}>
                {coloredTimeOfDayData.map((entry, index) => (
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
            {coloredTimeOfDayData.map((item, i) => (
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
          <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>🌙 Night Owls</h3>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <p style={{ color: '#45B7D1', fontSize: '2.5rem', fontWeight: '700' }}>
              {nightListening.total.toLocaleString()}
            </p>
            <p style={{ color: '#888' }}>scrobbles between 00:00 and 06:00</p>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>({nightListening.percentage}% of total)</p>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <p style={{ color: '#888', fontSize: '0.85rem', marginBottom: '8px' }}>Peak night listening year:</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{
                background: 'rgba(69, 183, 209, 0.2)', color: '#45B7D1',
                padding: '6px 14px', borderRadius: '12px', fontSize: '0.9rem', fontWeight: '600'
              }}>{nightListening.peak_year}</span>
              <span style={{ color: '#666' }}>{nightListening.peak_year_count.toLocaleString()} night scrobbles</span>
            </div>
          </div>
        </div>
      </div>

      {/* Weekend vs Weekday */}
      {weekendVsWeekday && (weekendVsWeekday.weekend > 0 || weekendVsWeekday.weekday > 0) && (
        <div style={{
          background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
          padding: '28px', border: '1px solid rgba(255,255,255,0.08)', marginTop: '24px'
        }}>
          <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.2rem' }}>📊 Weekend vs Weekday</h3>
          <div style={{ display: 'flex', gap: '24px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{ color: '#FFB347', fontSize: '2rem', fontWeight: '700', margin: 0 }}>
                {weekendVsWeekday.weekday.toLocaleString()}
              </p>
              <p style={{ color: '#888', fontSize: '0.9rem' }}>Weekday scrobbles</p>
              <p style={{ color: '#666', fontSize: '0.8rem' }}>
                ~{Math.round(weekendVsWeekday.weekday / 5)}/day
              </p>
            </div>
            <div style={{ 
              width: '2px', 
              background: 'rgba(255,255,255,0.1)',
              alignSelf: 'stretch'
            }} />
            <div style={{ textAlign: 'center' }}>
              <p style={{ color: '#1DB954', fontSize: '2rem', fontWeight: '700', margin: 0 }}>
                {weekendVsWeekday.weekend.toLocaleString()}
              </p>
              <p style={{ color: '#888', fontSize: '0.9rem' }}>Weekend scrobbles</p>
              <p style={{ color: '#666', fontSize: '0.8rem' }}>
                ~{Math.round(weekendVsWeekday.weekend / 2)}/day
              </p>
            </div>
          </div>
          <p style={{ color: '#666', fontSize: '0.85rem', marginTop: '16px', textAlign: 'center' }}>
            {weekendVsWeekday.weekend / 2 > weekendVsWeekday.weekday / 5 
              ? '🎉 You listen more on weekends!' 
              : '💼 You listen more during the week!'}
          </p>
        </div>
      )}

      {/* GitHub-style Calendar Heatmap */}
      {Object.keys(monthly).length > 0 && availableYears.length > 0 && (
        <div style={{
          background: 'rgba(255,255,255,0.03)', borderRadius: '20px',
          padding: '28px', border: '1px solid rgba(255,255,255,0.08)', marginTop: '24px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ color: '#fff', fontSize: '1.2rem', margin: 0 }}>📆 Monthly Activity ({calendarYear})</h3>
            <select 
              value={calendarYear}
              onChange={(e) => setCalendarYear(Number(e.target.value))}
              style={{
                padding: '8px 16px', borderRadius: '20px', border: 'none',
                background: 'rgba(255,255,255,0.1)', color: '#fff',
                cursor: 'pointer', fontSize: '0.9rem'
              }}
            >
              {availableYears.map(year => (
                <option key={year} value={year} style={{ background: '#1a1a2e' }}>{year}</option>
              ))}
            </select>
          </div>
          
          <MonthlyCalendarHeatmap year={calendarYear} monthly={monthly} />
        </div>
      )}
    </div>
  );
}

/**
 * Monthly Calendar Heatmap Component (simplified GitHub-style)
 */
function MonthlyCalendarHeatmap({ year, monthly }) {
  // Get monthly data for the selected year
  const yearMonthlyData = MONTHS.map((monthName, monthIndex) => {
    const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    return {
      month: monthName,
      count: monthly[key] || 0
    };
  });
  
  // Find max for color scaling
  const maxCount = Math.max(...yearMonthlyData.map(m => m.count), 1);
  
  // Color function
  const getMonthColor = (count) => {
    if (count === 0) return 'rgba(255,255,255,0.05)';
    const intensity = Math.min(count / maxCount, 1);
    // Green gradient like GitHub
    if (intensity < 0.25) return 'rgba(29, 185, 84, 0.25)';
    if (intensity < 0.5) return 'rgba(29, 185, 84, 0.5)';
    if (intensity < 0.75) return 'rgba(29, 185, 84, 0.75)';
    return 'rgba(29, 185, 84, 1)';
  };
  
  const yearTotal = yearMonthlyData.reduce((sum, m) => sum + m.count, 0);
  
  return (
    <div>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(12, 1fr)',
        gap: '8px',
        marginBottom: '16px'
      }}>
        {yearMonthlyData.map((monthData, i) => (
          <div key={i} style={{ textAlign: 'center' }}>
            <div 
              style={{
                aspectRatio: '1',
                background: getMonthColor(monthData.count),
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.75rem',
                color: monthData.count > maxCount * 0.5 ? '#fff' : '#888',
                fontWeight: monthData.count > maxCount * 0.5 ? '600' : '400',
                cursor: 'default',
                transition: 'transform 0.2s'
              }}
              title={`${monthData.month} ${year}: ${monthData.count.toLocaleString()} scrobbles`}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              {monthData.count > 0 ? monthData.count : ''}
            </div>
            <p style={{ color: '#666', fontSize: '0.7rem', marginTop: '4px' }}>{monthData.month}</p>
          </div>
        ))}
      </div>
      
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        padding: '12px 16px',
        background: 'rgba(255,255,255,0.03)',
        borderRadius: '12px'
      }}>
        <span style={{ color: '#888', fontSize: '0.9rem' }}>
          Total: <strong style={{ color: '#1DB954' }}>{yearTotal.toLocaleString()}</strong> scrobbles in {year}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ color: '#666', fontSize: '0.75rem' }}>Less</span>
          {[0.05, 0.25, 0.5, 0.75, 1].map((opacity, i) => (
            <div key={i} style={{
              width: '14px', height: '14px', borderRadius: '3px',
              background: opacity === 0.05 ? 'rgba(255,255,255,0.05)' : `rgba(29, 185, 84, ${opacity})`
            }} />
          ))}
          <span style={{ color: '#666', fontSize: '0.75rem' }}>More</span>
        </div>
      </div>
    </div>
  );
}
