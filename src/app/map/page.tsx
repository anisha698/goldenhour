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
  if (score >= 75) return '#e8612a';
  if (score >= 50) return '#f0c060';
  return '#8499cc';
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
        style: 'https://tiles.openfreemap.org/styles/positron',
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
            background: white;
            border: 2px solid ${color};
            display: flex; align-items: center; justify-content: center;
            font-size: 11px; font-weight: 600; font-family: monospace;
            color: ${color};
            transition: transform 0.15s;
            box-shadow: 0 2px 8px rgba(0,0,0,0.12);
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
            <div style="padding:12px 14px; background:#faf8f5; border-radius:12px;">
              <div style="font-size:10px; color:#a8a29e; font-weight:600; letter-spacing:0.08em; text-transform:uppercase; margin-bottom:4px">${spot.borough}</div>
              <div style="font-size:15px; font-weight:600; color:#2c2420; margin-bottom:4px; line-height:1.3">${spot.name}</div>
              <div style="font-size:11px; color:#a8a29e; margin-bottom:8px">${score.reason}</div>
              <div style="display:flex; align-items:center; justify-content:space-between;">
                <span style="font-size:11px; color:#c4b5a8; font-family:monospace">↓ ${sunset}</span>
                <span style="font-size:13px; color:${color}; font-weight:700; font-family:monospace">${score.total}</span>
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
      <div className="flex items-center gap-4 px-4 py-2 bg-[#f0ece6]/90 border-b border-stone-200/60 text-sm flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs text-stone-400 uppercase tracking-widest font-medium">Azimuth tonight</span>
          <span className="font-mono text-sm text-stone-700">{sunAzimuth ? `${sunAzimuth}°` : '…'}</span>
        </div>
        <div className="flex items-center gap-3 ml-auto">
          <LegendDot color="#e8612a" label="Great (75+)" />
          <LegendDot color="#f0c060" label="Good (50–74)" />
          <LegendDot color="#8499cc" label="Fair (<50)" />
        </div>
      </div>

      {/* Map */}
      <div className="relative flex-1">
        {!data && (
          <div className="absolute inset-0 flex items-center justify-center z-10 bg-[#f0ece6]/80">
            <div className="text-stone-400 flex items-center gap-3 text-sm">
              <div className="w-4 h-4 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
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
