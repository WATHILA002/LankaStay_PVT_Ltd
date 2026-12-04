const OSRM_BASE = 'https://router.project-osrm.org/table/v1/driving';
const matrixCache = new Map();

/**
 * Fetches real road driving durations (seconds) and distances (meters) via OSRM Table API.
 * @param {Array<{lat: number, lng: number}>} points - Coordinates in { lat, lng } format
 * @param {Object} options - Optional { sources, destinations, scaleFactor }
 */
export async function getOsrmTravelMatrix(points, options = {}) {
  if (!Array.isArray(points) || points.length < 2) return null;

  const validPoints = points.filter(
    (p) => p && typeof p.lat === 'number' && typeof p.lng === 'number' && !Number.isNaN(p.lat) && !Number.isNaN(p.lng)
  );
  if (validPoints.length < 2) return null;

  // OSRM requires "longitude,latitude" order
  const coordString = validPoints.map((p) => `${p.lng},${p.lat}`).join(';');
  const params = new URLSearchParams({
    annotations: 'duration,distance',
  });

  if (options.sources !== undefined) params.set('sources', String(options.sources));
  if (options.destinations !== undefined) params.set('destinations', String(options.destinations));
  if (options.scaleFactor !== undefined) params.set('scale_factor', String(options.scaleFactor));

  const url = `${OSRM_BASE}/${coordString}?${params.toString()}`;
  if (matrixCache.has(url)) return matrixCache.get(url);

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);

    const data = await res.json();
    if (data.code !== 'Ok') throw new Error(`OSRM status: ${data.code}`);

    const result = {
      durations: data.durations, // seconds: durations[fromIdx][toIdx]
      distances: data.distances, // meters: distances[fromIdx][toIdx]
    };

    matrixCache.set(url, result);
    return result;
  } catch (err) {
    console.warn('OSRM travel matrix fallback triggered:', err?.message || err);
    return null;
  }
}

export function formatDriveTime(seconds) {
  if (typeof seconds !== 'number' || Number.isNaN(seconds)) return 'Calculating...';
  const totalMins = Math.max(1, Math.round(seconds / 60));
  if (totalMins < 60) return `${totalMins} min drive`;
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return mins > 0 ? `${hrs} hr ${mins} min drive` : `${hrs} hr drive`;
}

export function formatRoadKm(meters) {
  if (typeof meters !== 'number' || Number.isNaN(meters)) return '';
  return `${(meters / 1000).toFixed(1)} km`;
}