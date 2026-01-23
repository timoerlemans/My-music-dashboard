import { useState, useEffect } from 'react';

/**
 * Custom hook to load generated aggregations data
 * Uses the new aggregations.generated.json format
 * @returns {Object} { data, loading, error, metadata }
 */
export function useGeneratedAggregations() {
  const [data, setData] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch aggregations
        const aggResponse = await fetch('/data/aggregations.generated.json');
        if (!aggResponse.ok) {
          throw new Error('Failed to load aggregations data');
        }
        const aggData = await aggResponse.json();
        setData(aggData);

        // Try to fetch metadata (optional)
        try {
          const metaResponse = await fetch('/data/metadata-normalized.json');
          if (metaResponse.ok) {
            const metaData = await metaResponse.json();
            setMetadata(metaData);
          }
        } catch {
          // Metadata is optional, continue without it
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return { data, metadata, loading, error };
}



/**
 * Hook to get album art URL from metadata
 */
export function useAlbumArt(metadata, artist, album) {
  if (!metadata?.albums || !artist || !album) return null;
  
  const key = `${artist.toLowerCase().trim()}|||${album.toLowerCase().trim()}`;
  return metadata.albums[key]?.art || null;
}

/**
 * Hook to get artist tags from metadata
 */
export function useArtistTags(metadata, artist) {
  if (!metadata?.artists || !artist) return [];
  
  const normalized = artist.toLowerCase().trim().replace(/\s+/g, ' ');
  return metadata.artists[normalized]?.tags || [];
}
