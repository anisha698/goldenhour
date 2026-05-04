export interface Spot {
  slug: string;
  name: string;
  borough: 'Manhattan' | 'Brooklyn' | 'Queens' | 'Jersey City' | 'Hoboken' | 'Edgewater';
  lat: number;
  lng: number;
  ideal_azimuth: number;
  viewing_arc: [number, number];
  elevation_m: number;
  description: string;
  getting_there: string;
  best_for: string[];
  photo_url?: string | null;
}

export interface WeatherData {
  cloudcover: number;
  cloudcover_low: number;
  cloudcover_mid: number;
  cloudcover_high: number;
  visibility: number;
  relative_humidity_2m: number;
}

export interface SunInfo {
  sunsetTime: Date;
  goldenHourStart: Date;
  goldenHourEnd: Date;
  azimuth: number;
}

export interface ScoreBreakdown {
  cloud_score: number;
  visibility_score: number;
  azimuth_score: number;
  total: number;
  reason: string;
}

export interface RankedSpot {
  spot: Spot;
  score: ScoreBreakdown;
  sunInfo: SunInfo;
  weather: WeatherData | null;
}

export interface DayForecast {
  date: string;
  bestSpot: RankedSpot | null;
  sunsetTime: Date;
  azimuth: number;
}
