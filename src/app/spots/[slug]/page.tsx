'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import SunsetGradient from '@/components/SunsetGradient';
import { ScoreBar } from '@/components/ScoreBadge';
import { Spot, ScoreBreakdown, SunInfo, WeatherData } from '@/lib/types';

interface DayData {
  date: string;
  sunInfo: SunInfo;
  weather: WeatherData | null;
  score: ScoreBreakdown;
}

interface SpotData {
  spot: Spot;
  week: DayData[];
  bestDates: { date: string; azimuth: number }[];
}

function formatTime(d: string | Date): string {
  return new Date(d).toLocaleTimeString('en-US', {
    hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York', hour12: true,
  });
}

function formatDate(d: string): string {
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  });
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-stone-100 last:border-0">
      <span className="text-xs text-stone-400 uppercase tracking-widest font-medium">{label}</span>
      <span className="font-mono text-sm text-stone-700">{value}</span>
    </div>
  );
}

export default function SpotPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<SpotData | null>(null);
  const [loading, setLoading] = useState(true);
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/api/spots/${slug}`)
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!mapRef.current || !data) return;

    let map: import('maplibre-gl').Map;

    async function initMap() {
      const maplibregl = await import('maplibre-gl');
      await import('maplibre-gl/dist/maplibre-gl.css');

      const { spot, week } = data!;
      const azimuth = week[0]?.sunInfo ? Number(week[0].sunInfo.azimuth) : 270;

      map = new maplibregl.Map({
        container: mapRef.current!,
        style: 'https://tiles.openfreemap.org/styles/positron',
        center: [spot.lng, spot.lat],
        zoom: 13,
        attributionControl: false,
      });

      map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

      map.on('load', () => {
        const el = document.createElement('div');
        el.style.cssText = `width:14px;height:14px;border-radius:50%;background:#e8612a;border:3px solid white;box-shadow:0 2px 8px rgba(232,97,42,0.4);`;
        new maplibregl.Marker({ element: el }).setLngLat([spot.lng, spot.lat]).addTo(map);

        const rad = ((azimuth - 90) * Math.PI) / 180;
        const dist = 0.06;
        const endLng = spot.lng + dist * Math.cos(rad);
        const endLat = spot.lat + dist * Math.sin(rad);

        map.addSource('sun-ray', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: [[spot.lng, spot.lat], [endLng, endLat]] },
          },
        });
        map.addLayer({
          id: 'sun-ray-line',
          type: 'line',
          source: 'sun-ray',
          paint: { 'line-color': '#e8612a', 'line-width': 2, 'line-dasharray': [4, 3], 'line-opacity': 0.7 },
        });
      });
    }

    initMap();
    return () => map?.remove();
  }, [data]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="animate-pulse space-y-4">
          <div className="h-64 bg-stone-100 rounded-3xl" />
          <div className="h-6 w-64 bg-stone-100 rounded" />
          <div className="h-4 w-48 bg-stone-100 rounded" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 text-stone-400">
        Spot not found. <Link href="/" className="text-stone-600 hover:underline">← Back</Link>
      </div>
    );
  }

  const { spot, week, bestDates } = data;
  const today = week[0];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/" className="text-xs text-stone-400 uppercase tracking-widest hover:text-stone-600 flex items-center gap-1 mb-6 transition-colors">
        ← All Spots
      </Link>

      {/* Hero gradient */}
      <div className="bg-white/60 rounded-3xl border border-stone-200/60 overflow-hidden mb-4">
        <SunsetGradient score={today?.score.total ?? 0} className="h-52 w-full rounded-none" />
        <div className="px-6 py-5">
          <p className="text-xs text-stone-400 uppercase tracking-widest font-medium mb-1">{spot.borough}</p>
          <h1 className="font-serif text-3xl text-stone-800 mb-2">{spot.name}</h1>
          <p className="text-sm text-stone-500 leading-relaxed mb-4">{spot.description}</p>
          <div className="flex flex-wrap gap-2">
            {spot.best_for.map((tag) => (
              <span key={tag} className="text-xs bg-stone-100 text-stone-500 px-2.5 py-1 rounded-full">{tag}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-4">
        {/* Tonight's score */}
        {today && (
          <div className="bg-white/60 border border-stone-200/60 rounded-2xl p-5">
            <p className="text-xs text-stone-400 uppercase tracking-widest font-medium mb-3">Tonight&apos;s Forecast</p>
            <div className="mb-3">
              <p className="text-xs text-stone-400 uppercase tracking-widest font-medium mb-2">% Full Visibility</p>
              <ScoreBar score={today.score.total} />
            </div>
            <p className="text-xs text-stone-400 mb-4 leading-relaxed">{today.score.reason}</p>
            <div>
              <StatRow label="Sunset" value={formatTime(today.sunInfo.sunsetTime)} />
              <StatRow label="Golden Hour" value={formatTime(today.sunInfo.goldenHourStart)} />
              <StatRow label="Sun Azimuth" value={`${Math.round(Number(today.sunInfo.azimuth))}°`} />
              <StatRow label="Ideal Azimuth" value={`${spot.ideal_azimuth}°`} />
              {today.weather && (
                <>
                  <StatRow label="High Clouds" value={`${today.weather.cloudcover_high}%`} />
                  <StatRow label="Visibility" value={`${(today.weather.visibility / 1000).toFixed(0)} km`} />
                  <StatRow label="Humidity" value={`${today.weather.relative_humidity_2m}%`} />
                </>
              )}
            </div>
          </div>
        )}

        {/* Getting there */}
        <div className="flex flex-col gap-4">
          <div className="bg-white/60 border border-stone-200/60 rounded-2xl p-5 flex-1">
            <p className="text-xs text-stone-400 uppercase tracking-widest font-medium mb-2">Getting There</p>
            <p className="text-sm text-stone-600 leading-relaxed">{spot.getting_there}</p>
          </div>

          {/* Mini map */}
          <div className="rounded-2xl overflow-hidden border border-stone-200/60" style={{ height: 180 }}>
            <div ref={mapRef} className="w-full h-full" />
          </div>
        </div>
      </div>

      {/* 7-day forecast */}
      <div className="bg-white/60 border border-stone-200/60 rounded-2xl p-5 mb-4">
        <p className="text-xs text-stone-400 uppercase tracking-widest font-medium mb-3">7-Day Forecast</p>
        <div className="space-y-2">
          {week.map((day, i) => (
            <div key={day.date} className="flex items-center gap-3">
              <span className="text-xs text-stone-400 w-20 shrink-0">
                {i === 0 ? 'Today' : formatDate(day.date)}
              </span>
              <div className="flex-1">
                <ScoreBar score={day.score.total} />
              </div>
              <span className="text-xs text-stone-300 font-mono w-16 text-right">
                {formatTime(day.sunInfo.sunsetTime)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Best dates */}
      {bestDates.length > 0 && (
        <div className="bg-white/60 border border-stone-200/60 rounded-2xl p-5">
          <p className="text-xs text-stone-400 uppercase tracking-widest font-medium mb-1">Best Dates This Year</p>
          <p className="text-xs text-stone-400 mb-3">
            When sun azimuth aligns within ±15° of {spot.ideal_azimuth}°
          </p>
          <div className="flex flex-wrap gap-2">
            {bestDates.map((d) => (
              <span
                key={d.date}
                className="text-xs bg-stone-100 hover:bg-stone-200 text-stone-600 px-3 py-1.5 rounded-full font-mono transition-colors"
              >
                {formatDate(d.date)} · {d.azimuth}°
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
