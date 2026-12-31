import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry, MultiPolygon, Polygon } from "geojson";
import countriesTopo from "world-atlas/countries-110m.json";

export interface EarthCity {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  region: string;
}

export interface PinnedLocation {
  name: string;
  subtitle: string;
  lat: number;
  lon: number;
  cityId?: string;
}

export const WORLD_CITIES: EarthCity[] = [
  { id: "city-nyc", name: "New York", country: "United States", lat: 40.7128, lon: -74.006, region: "North America" },
  { id: "city-la", name: "Los Angeles", country: "United States", lat: 34.0522, lon: -118.2437, region: "North America" },
  { id: "city-chicago", name: "Chicago", country: "United States", lat: 41.8781, lon: -87.6298, region: "North America" },
  { id: "city-sf", name: "San Francisco", country: "United States", lat: 37.7749, lon: -122.4194, region: "North America" },
  { id: "city-toronto", name: "Toronto", country: "Canada", lat: 43.6532, lon: -79.3832, region: "North America" },
  { id: "city-vancouver", name: "Vancouver", country: "Canada", lat: 49.2827, lon: -123.1207, region: "North America" },
  { id: "city-mexico", name: "Mexico City", country: "Mexico", lat: 19.4326, lon: -99.1332, region: "North America" },
  { id: "city-anchorage", name: "Anchorage", country: "United States", lat: 61.2181, lon: -149.9003, region: "North America" },
  { id: "city-honolulu", name: "Honolulu", country: "United States", lat: 21.3069, lon: -157.8583, region: "Pacific" },

  { id: "city-sao-paulo", name: "São Paulo", country: "Brazil", lat: -23.5505, lon: -46.6333, region: "South America" },
  { id: "city-rio", name: "Rio de Janeiro", country: "Brazil", lat: -22.9068, lon: -43.1729, region: "South America" },
  { id: "city-buenos-aires", name: "Buenos Aires", country: "Argentina", lat: -34.6037, lon: -58.3816, region: "South America" },
  { id: "city-santiago", name: "Santiago", country: "Chile", lat: -33.4489, lon: -70.6693, region: "South America" },
  { id: "city-bogota", name: "Bogotá", country: "Colombia", lat: 4.711, lon: -74.0721, region: "South America" },
  { id: "city-lima", name: "Lima", country: "Peru", lat: -12.0464, lon: -77.0428, region: "South America" },

  { id: "city-london", name: "London", country: "United Kingdom", lat: 51.5074, lon: -0.1278, region: "Europe" },
  { id: "city-paris", name: "Paris", country: "France", lat: 48.8566, lon: 2.3522, region: "Europe" },
  { id: "city-berlin", name: "Berlin", country: "Germany", lat: 52.52, lon: 13.405, region: "Europe" },
  { id: "city-madrid", name: "Madrid", country: "Spain", lat: 40.4168, lon: -3.7038, region: "Europe" },
  { id: "city-rome", name: "Rome", country: "Italy", lat: 41.9028, lon: 12.4964, region: "Europe" },
  { id: "city-amsterdam", name: "Amsterdam", country: "Netherlands", lat: 52.3676, lon: 4.9041, region: "Europe" },
  { id: "city-stockholm", name: "Stockholm", country: "Sweden", lat: 59.3293, lon: 18.0686, region: "Europe" },
  { id: "city-reykjavik", name: "Reykjavik", country: "Iceland", lat: 64.1466, lon: -21.9426, region: "Europe" },
  { id: "city-athens", name: "Athens", country: "Greece", lat: 37.9838, lon: 23.7275, region: "Europe" },
  { id: "city-istanbul", name: "Istanbul", country: "Turkey", lat: 41.0082, lon: 28.9784, region: "Europe / Asia" },
  { id: "city-moscow", name: "Moscow", country: "Russia", lat: 55.7558, lon: 37.6173, region: "Europe" },

  { id: "city-cairo", name: "Cairo", country: "Egypt", lat: 30.0444, lon: 31.2357, region: "Africa" },
  { id: "city-casablanca", name: "Casablanca", country: "Morocco", lat: 33.5731, lon: -7.5898, region: "Africa" },
  { id: "city-lagos", name: "Lagos", country: "Nigeria", lat: 6.5244, lon: 3.3792, region: "Africa" },
  { id: "city-nairobi", name: "Nairobi", country: "Kenya", lat: -1.2921, lon: 36.8219, region: "Africa" },
  { id: "city-cape-town", name: "Cape Town", country: "South Africa", lat: -33.9249, lon: 18.4241, region: "Africa" },

  { id: "city-dubai", name: "Dubai", country: "UAE", lat: 25.2048, lon: 55.2708, region: "Middle East" },
  { id: "city-riyadh", name: "Riyadh", country: "Saudi Arabia", lat: 24.7136, lon: 46.6753, region: "Middle East" },

  { id: "city-mumbai", name: "Mumbai", country: "India", lat: 19.076, lon: 72.8777, region: "Asia" },
  { id: "city-delhi", name: "New Delhi", country: "India", lat: 28.6139, lon: 77.209, region: "Asia" },
  { id: "city-bengaluru", name: "Bengaluru", country: "India", lat: 12.9716, lon: 77.5946, region: "Asia" },
  { id: "city-karachi", name: "Karachi", country: "Pakistan", lat: 24.8607, lon: 67.0011, region: "Asia" },
  { id: "city-dhaka", name: "Dhaka", country: "Bangladesh", lat: 23.8103, lon: 90.4125, region: "Asia" },
  { id: "city-bangkok", name: "Bangkok", country: "Thailand", lat: 13.7563, lon: 100.5018, region: "Asia" },
  { id: "city-singapore", name: "Singapore", country: "Singapore", lat: 1.3521, lon: 103.8198, region: "Asia" },
  { id: "city-jakarta", name: "Jakarta", country: "Indonesia", lat: -6.2088, lon: 106.8456, region: "Asia" },
  { id: "city-hong-kong", name: "Hong Kong", country: "China", lat: 22.3193, lon: 114.1694, region: "Asia" },
  { id: "city-shanghai", name: "Shanghai", country: "China", lat: 31.2304, lon: 121.4737, region: "Asia" },
  { id: "city-beijing", name: "Beijing", country: "China", lat: 39.9042, lon: 116.4074, region: "Asia" },
  { id: "city-seoul", name: "Seoul", country: "South Korea", lat: 37.5665, lon: 126.978, region: "Asia" },
  { id: "city-tokyo", name: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503, region: "Asia" },
  { id: "city-manila", name: "Manila", country: "Philippines", lat: 14.5995, lon: 120.9842, region: "Asia" },

  { id: "city-sydney", name: "Sydney", country: "Australia", lat: -33.8688, lon: 151.2093, region: "Oceania" },
  { id: "city-melbourne", name: "Melbourne", country: "Australia", lat: -37.8136, lon: 144.9631, region: "Oceania" },
  { id: "city-auckland", name: "Auckland", country: "New Zealand", lat: -36.8485, lon: 174.7633, region: "Oceania" },
];

type CountryFeature = Feature<Geometry, { name?: string }>;

let cachedCountries: CountryFeature[] | null = null;
export function getCountriesGeo(): FeatureCollection<Geometry, { name?: string }> {
  const topo = countriesTopo as unknown as Parameters<typeof feature>[0] & {
    objects: { countries: Parameters<typeof feature>[1] };
  };
  const fc = feature(topo, topo.objects.countries) as unknown as FeatureCollection<
    Geometry,
    { name?: string }
  >;
  cachedCountries = fc.features;
  return fc;
}

function pointInRing(lon: number, lat: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1];
    const xj = ring[j][0], yj = ring[j][1];
    if (Math.abs(xi - xj) > 180) continue; // skip antimeridian wrap segment
    const intersect =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInPoly(lon: number, lat: number, rings: number[][][]): boolean {
  if (!rings.length || !pointInRing(lon, lat, rings[0])) return false;
  for (let i = 1; i < rings.length; i++) {
    if (pointInRing(lon, lat, rings[i])) return false;
  }
  return true;
}

export function findCountryAt(lat: number, lon: number): string | null {
  if (!cachedCountries) getCountriesGeo();
  const list = cachedCountries!;
  for (const f of list) {
    const g = f.geometry;
    if (!g) continue;
    if (g.type === "Polygon") {
      if (pointInPoly(lon, lat, (g as Polygon).coordinates)) {
        return f.properties?.name ?? null;
      }
    } else if (g.type === "MultiPolygon") {
      for (const poly of (g as MultiPolygon).coordinates) {
        if (pointInPoly(lon, lat, poly)) return f.properties?.name ?? null;
      }
    }
  }
  return null;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

function oceanNameAt(lat: number, lon: number): string {
  if (lat > 66.5) return "Arctic Ocean";
  if (lat < -60) return "Southern Ocean";
  if (lon >= 20 && lon <= 146 && lat < 30) return "Indian Ocean";
  if (lon > -70 && lon < 20) return "Atlantic Ocean";
  return "Pacific Ocean";
}

export function describeCoordinates(lat: number, lon: number): PinnedLocation {
  let nearest: EarthCity | null = null;
  let bestKm = Infinity;
  for (const c of WORLD_CITIES) {
    const d = haversineKm(lat, lon, c.lat, c.lon);
    if (d < bestKm) {
      bestKm = d;
      nearest = c;
    }
  }
  if (nearest && bestKm < 90) {
    return {
      name: nearest.name,
      subtitle: `${nearest.country} · ${formatLatLon(lat, lon)}`,
      lat,
      lon,
      cityId: nearest.id,
    };
  }
  const country = findCountryAt(lat, lon);
  if (country) {
    return {
      name: country,
      subtitle: nearest
        ? `${Math.round(bestKm)} km from ${nearest.name} · ${formatLatLon(lat, lon)}`
        : formatLatLon(lat, lon),
      lat,
      lon,
    };
  }
  const ocean = oceanNameAt(lat, lon);
  return {
    name: ocean,
    subtitle: nearest && bestKm < 1200
      ? `${Math.round(bestKm)} km from ${nearest.name} · ${formatLatLon(lat, lon)}`
      : formatLatLon(lat, lon),
    lat,
    lon,
  };
}

export function formatLatLon(lat: number, lon: number): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}°${ns}, ${Math.abs(lon).toFixed(2)}°${ew}`;
}
