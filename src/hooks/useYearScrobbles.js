import { useState, useEffect } from 'react';

/**
 * Custom hook to load scrobbles for a specific year
 * @param {number|string} year - The year to load scrobbles for
 * @returns {Object} { scrobbles, loading, error }
 */
export function useYearScrobbles(year) {
  const [scrobbles, setScrobbles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!year) {
      setLoading(false);
      return;
    }

    async function fetchData() {
      setLoading(true);
      setError(null);
      
      try {
        const response = await fetch(`/data/scrobbles-${year}.json`);
        if (!response.ok) {
          throw new Error(`Failed to load scrobbles for ${year}: ${response.status}`);
        }
        const json = await response.json();
        setScrobbles(json);
      } catch (err) {
        setError(err.message);
        setScrobbles([]);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [year]);

  return { scrobbles, loading, error };
}
