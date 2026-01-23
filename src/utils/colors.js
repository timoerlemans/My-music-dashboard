/**
 * Chart and UI color constants
 */

// Time of day colors for pie chart
export const timeOfDayColors = {
  'Morning (06-12)': '#FFB347',
  'Afternoon (12-18)': '#FF6B6B',
  'Evening (18-24)': '#4ECDC4',
  'Night (00-06)': '#45B7D1'
};

// Main theme colors
export const themeColors = {
  primary: '#d51007',
  primaryLight: '#ff3333',
  secondary: '#1DB954',
  accent1: '#FFB347',
  accent2: '#4ECDC4',
  accent3: '#45B7D1',
  accent4: '#FF6B6B'
};

// Stat card colors
export const statColors = {
  scrobbles: '#d51007',
  artists: '#1DB954',
  albums: '#FFB347',
  tracks: '#4ECDC4',
  avgPerDay: '#FF6B6B',
  peakHour: '#45B7D1'
};

/**
 * Get heatmap cell color based on value intensity
 * @param {number} value - The cell value
 * @param {number} max - Maximum value for normalization
 * @returns {string} RGBA color string
 */
export function getHeatColor(value, max = 800) {
  const intensity = Math.min(value / max, 1);
  if (intensity < 0.2) return 'rgba(29, 185, 84, 0.15)';
  if (intensity < 0.4) return 'rgba(29, 185, 84, 0.35)';
  if (intensity < 0.6) return 'rgba(29, 185, 84, 0.55)';
  if (intensity < 0.8) return 'rgba(29, 185, 84, 0.75)';
  return 'rgba(29, 185, 84, 0.95)';
}

/**
 * Get ranking badge color
 * @param {number} rank - Position (0-indexed)
 * @returns {string} Color for the badge
 */
export function getRankColor(rank) {
  if (rank === 0) return '#d51007'; // Gold/Red
  if (rank === 1) return '#888';    // Silver
  if (rank === 2) return '#CD7F32'; // Bronze
  return 'rgba(255,255,255,0.1)';
}
