'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import ScoreBadge from '@/components/ScoreBadge';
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

function ScoreBar({ label, value, max = 100 }: { label: string; value: number; max?: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-stone-400 text-sm w-24 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-stone-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-amber-400/70 rounded-full transition-all duration-500"
          style={{ width: `${(value / max) * 100}%` }}
        />
      </div>
      <span className="text-stone-300 text-sm font-mono w-8 text-right">{value}</span>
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
      const todaySunInfo = week[0]?.sunInfo;
      const azimuth = todaySunInfo ? Number(todaySunInfo.azimuth) : 270;

      map = new maplibregl.Map({
        container: mapRef.current!,
        style: 'https://tiles.openfreemap.org/styles/dark',
        center: [spot.lng, spot.lat],
        zoom: 13,
        attributionControl: false,
      });

      map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

      map.on('load', () => {
        // Spot marker
        const el = document.createElement('div');
        el.style.cssText = `width:16px;height:16px;border-radius:50%;background:#f59e0b;border:3px solid #fbbf24;box-shadow:0 0 16px #f59e0b88;`;
        new maplibregl.Marker({ element: el }).setLngLat([spot.lng, spot.lat]).addTo(map);

        // Sun direction ray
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
          paint: { 'line-color': '#f59e0b', 'line-width': 2, 'line-dasharray': [4, 3] },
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
          <div className="h-8 w-64 bg-stone-800 rounded" />
          <div className="h-4 w-48 bg-stone-800 rounded" />
          <div className="h-48 bg-stone-900 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10 text-stone-400">
        Spot not found. <Link href="/" className="text-amber-400 hover:underline">← Back</Link>
      </div>
    );
  }

  const { spot, week, bestDates } = data;
  const today = week[0];

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Breadcrumb */}
      <Link href="/" className="text-stone-500 hover:text-amber-400 text-sm flex items-center gap-1 mb-6">
        ← All spots
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-4 mb-8">
        <div className="flex-1">
          <span className="text-xs text-amber-400/70 uppercase tracking-wider font-medium">{spot.borough}</span>
          <h1 className="text-3xl font-bold text-stone-100 mt-1 mb-2">{spot.name}</h1>
          <p className="text-stone-400 leading-relaxed">{spot.description}</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {spot.best_for.map((tag) => (
              <span key={tag} className="text-xs bg-stone-800 text-stone-400 px-2 py-1 rounded-lg">{tag}</span>
            ))}
          </div>
        </div>
        {today && <ScoreBadge score={today.score.total} size="lg" />}
      </div>

      {/* Today's breakdown */}
      {today && (
        <div className="bg-stone-900/60 border border-stone-700/50 rounded-2xl p-6 mb-6">
          <h2 className="text-stone-200 font-semibold mb-1">Tonight&apos;s Forecast</h2>
          <p className="text-stone-500 text-sm mb-4">{today.score.reason}</p>

          <div className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-3">
              <ScoreBar label="Cloud cover" value={today.score.cloud_score} />
              <ScoreBar label="Visibility" value={today.score.visibility_score} />
              <ScoreBar label="Azimuth align" value={today.score.azimuth_score} />
            </div>
            <div className="space-y-2 text-sm">
              <Row label="Sunset" value={formatTime(today.sunInfo.sunsetTime)} />
              <Row label="Golden hour" value={`${formatTime(today.sunInfo.goldenHourStart)} – ${formatTime(today.sunInfo.goldenHourEnd)}`} />
              <Row label="Sun azimuth" value={`${Math.round(Number(today.sunInfo.azimuth))}°`} />
              <Row label="Ideal azimuth" value={`${spot.ideal_azimuth}°`} />
              {today.weather && (
                <>
                  <Row label="High clouds" value={`${today.weather.cloudcover_high}%`} />
                  <Row label="Visibility" value={`${(today.weather.visibility / 1000).toFixed(0)} km`} />
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mini map */}
      <div className="rounded-2xl overflow-hidden border border-stone-700/50 mb-6" style={{ height: 240 }}>
        <div ref={mapRef} className="w-full h-full" />
      </div>

      {/* Getting there */}
      <div className="bg-stone-900/40 border border-stone-700/40 rounded-2xl p-5 mb-6">
        <h3 className="text-stone-200 font-semibold mb-2 flex items-center gap-2">
          <span>🚇</span> Getting There
        </h3>
        <p className="text-stone-400 text-sm leading-relaxed">{spot.getting_there}</p>
      </div>

      {/* 7-day forecast */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-stone-200 mb-4">7-Day Forecast</h2>
        <div className="space-y-2">
          {week.map((day, i) => (
            <div
              key={day.date}
              className="flex items-center gap-4 bg-stone-900/50 border border-stone-800/50 rounded-xl px-4 py-3"
            >
              <span className="text-stone-400 text-sm w-24 shrink-0">
                {i === 0 ? 'Today' : formatDate(day.date)}
              </span>
              <div className="flex-1 h-1.5 bg-stone-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${day.score.total}%`,
                    background: day.score.total >= 75 ? '#34d399' : day.score.total >= 50 ? '#fbbf24' : '#f87171',
                  }}
                />
              </div>
              <span className="font-mono text-sm text-stone-300 w-8 text-right">{day.score.total}</span>
              <span className="text-stone-500 text-xs font-mono w-20 text-right">
                ↓ {formatTime(day.sunInfo.sunsetTime)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Best dates this year */}
      {bestDates.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-stone-200 mb-2">Best Dates This Year</h2>
          <p className="text-stone-500 text-sm mb-4">
            Dates when the sun azimuth aligns within ±15° of this spot&apos;s ideal {spot.ideal_azimuth}° viewing direction.
          </p>
          <div className="flex flex-wrap gap-2">
            {bestDates.map((d) => (
              <span
                key={d.date}
                className="text-xs bg-amber-900/30 border border-amber-700/30 text-amber-300 px-3 py-1.5 rounded-lg font-mono"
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

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-stone-500">{label}</span>
      <span className="text-stone-200 font-mono">{value}</span>
    </div>
  );
}
