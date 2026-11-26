import React, { useState } from 'react';
import { Marker, Tooltip, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { STATION_TYPES } from '../mock/stations';

const sizeForZoom = (z) => Math.max(18, Math.min(56, Math.round(18 + (z - 9) * 8)));
const iconCache = {};
const iconFor = (type, size, shift) => {
  const k = `${type}-${size}-${shift}`;
  if (!iconCache[k]) {
    iconCache[k] = L.icon({ iconUrl: STATION_TYPES[type].icon, iconSize: [size, size], iconAnchor: [size / 2 - shift * size * 0.9, size / 2], className: 'drop-shadow-md' });
  }
  return iconCache[k];
};

// Logos sharing the same spot sit side by side instead of on top of each other.
const withShift = (stations) => {
  const seen = {};
  return stations.map((s) => {
    const k = s.pos.map((v) => v.toFixed(3)).join(',');
    seen[k] = (seen[k] ?? -1) + 1;
    return { ...s, shift: seen[k] };
  });
};

export default function StationMarkers({ hidden, stations }) {
  const [zoom, setZoom] = useState(9);
  const map = useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  const size = sizeForZoom(zoom);
  return withShift(stations.filter((s) => !hidden.has(s.type))).map((s) => (
    <Marker key={s.code || s.name} position={s.pos} icon={iconFor(s.type, size, s.shift)} zIndexOffset={s.type === 'base' ? 500 : 400}>
      <Tooltip direction="top" offset={[s.shift * size * 0.9, -size / 2]}>
        <span className="font-semibold">{s.code ? `${s.code} \u2013 ` : ''}{s.name}</span>
        <span className="block text-[10px] text-slate-500">{STATION_TYPES[s.type].label}</span>
      </Tooltip>
    </Marker>
  ));
}
