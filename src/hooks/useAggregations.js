import { useState, useEffect } from 'react';

/**
 * Custom hook to load aggregated scrobble data
 * @returns {Object} { data, loading, error }
 */
export function useAggregations() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch('/data/aggregations.json');
        if (!response.ok) {
          throw new Error(`Failed to load aggregations: ${response.status}`);
        }
        const json = await response.json();
        setData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return { data, loading, error };
}
