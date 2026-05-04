'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RankedSpot, SunInfo } from '@/lib/types';

interface ForecastData {
  today: {
    sunInfo: SunInfo;
    top3: RankedSpot[];
    allSpots: RankedSpot[];
  };
  weatherAvailable: boolean;
}

function scoreToColor(score: number): string {
  if (score >= 75) return '#34d399'; // emerald
  if (score >= 50) return '#fbbf24'; // amber
  return '#f87171'; // red
}

export default function MapPage() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<ForecastData | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/forecast')
      .then((r) => r.json())
      .then(setData)
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!mapRef.current || !data) return;

    let map: maplibregl.Map;
    let maplibregl: typeof import('maplibre-gl');

    async function initMap() {
      maplibregl = await import('maplibre-gl');
      await import('maplibre-gl/dist/maplibre-gl.css');

      map = new maplibregl.Map({
        container: mapRef.current!,
        style: 'https://tiles.openfreemap.org/styles/dark',
        center: [-74.01, 40.73],
        zoom: 11.5,
        attributionControl: false,
      });

      map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
      map.addControl(new maplibregl.NavigationControl(), 'top-right');

      map.on('load', () => {
        if (!data) return;
        const sunAzimuth = Number(data.today.sunInfo.azimuth);

        // Draw sunset azimuth ray from NYC center
        const nycLat = 40.7128;
        const nycLng = -74.006;
        const rad = ((sunAzimuth - 90) * Math.PI) / 180;
        const dist = 0.15;
        const endLng = nycLng + dist * Math.cos(rad);
        const endLat = nycLat + dist * Math.sin(rad);

        map.addSource('azimuth', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: [[nycLng, nycLat], [endLng, endLat]],
            },
          },
        });

        map.addLayer({
          id: 'azimuth-line',
          type: 'line',
          source: 'azimuth',
          paint: {
            'line-color': '#f59e0b',
            'line-width': 2,
            'line-opacity': 0.6,
            'line-dasharray': [4, 4],
          },
        });

        // Add spot markers
        for (const ranked of data.today.allSpots) {
          const { spot, score } = ranked;
          const color = scoreToColor(score.total);

          const el = document.createElement('div');
          el.className = 'cursor-pointer';
          el.style.cssText = `
            width: 36px; height: 36px;
            border-radius: 50%;
            background: ${color}22;
            border: 2px solid ${color};
            display: flex; align-items: center; justify-content: center;
            font-size: 11px; font-weight: bold; font-family: monospace;
            color: ${color};
            transition: transform 0.15s;
            box-shadow: 0 0 12px ${color}44;
          `;
          el.textContent = String(score.total);
          el.addEventListener('mouseenter', () => (el.style.transform = 'scale(1.2)'));
          el.addEventListener('mouseleave', () => (el.style.transform = 'scale(1)'));
          el.addEventListener('click', () => router.push(`/spots/${spot.slug}`));

          const sunset = new Date(ranked.sunInfo.sunsetTime).toLocaleTimeString('en-US', {
            hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York', hour12: true,
          });

          const popup = new maplibregl.Popup({
            offset: 20,
            closeButton: false,
            maxWidth: '220px',
          }).setHTML(`
            <div style="padding:12px 14px; background:#1c1917; border-radius:12px;">
              <div style="font-size:11px; color:#a78bfa; font-weight:600; letter-spacing:0.05em; text-transform:uppercase; margin-bottom:4px">${spot.borough}</div>
              <div style="font-size:15px; font-weight:700; color:#f5f5f4; margin-bottom:6px; line-height:1.3">${spot.name}</div>
              <div style="font-size:11px; color:#a8a29e; margin-bottom:8px">${score.reason}</div>
              <div style="display:flex; align-items:center; justify-content:space-between;">
                <span style="font-size:11px; color:#78716c; font-family:monospace">↓ ${sunset}</span>
                <span style="font-size:12px; color:${color}; font-weight:700; font-family:monospace">${score.total}/100</span>
              </div>
            </div>
          `);

          new maplibregl.Marker({ element: el })
            .setLngLat([spot.lng, spot.lat])
            .setPopup(popup)
            .addTo(map);
        }
      });
    }

    initMap();
    return () => map?.remove();
  }, [data, router]);

  const sunAzimuth = data ? Math.round(Number(data.today.sunInfo.azimuth)) : null;

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col">
      {/* Controls bar */}
      <div className="flex items-center gap-4 px-4 py-2 bg-stone-950/90 border-b border-stone-800/60 text-sm flex-shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-stone-500">Tonight&apos;s sunset azimuth:</span>
          <span className="font-mono text-amber-300">{sunAzimuth ? `${sunAzimuth}°` : '…'}</span>
        </div>
        <div className="flex items-center gap-3 ml-auto">
          <LegendDot color="#34d399" label="Great (75+)" />
          <LegendDot color="#fbbf24" label="Good (50–74)" />
          <LegendDot color="#f87171" label="Fair (<50)" />
        </div>
      </div>

      {/* Map */}
      <div className="relative flex-1">
        {!data && (
          <div className="absolute inset-0 flex items-center justify-center z-10 bg-stone-950/80">
            <div className="text-stone-400 flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              Loading forecast…
            </div>
          </div>
        )}
        <div ref={mapRef} className="w-full h-full" />
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-3 h-3 rounded-full" style={{ background: color }} />
      <span className="text-stone-400 text-xs">{label}</span>
    </div>
  );
}
