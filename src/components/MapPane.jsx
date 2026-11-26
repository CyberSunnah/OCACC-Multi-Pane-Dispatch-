import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { geocodeAddress, HOSPITAL_COORDS, OTTAWA_CENTER, unitOriginFor } from '../utils/geocode';

// Priority -> color
const PRI_COLOR = {
  RED: '#dc2626',
  ORANGE: '#f97316',
  YELLOW: '#facc15',
  GREEN: '#22c55e',
  PURPLE: '#a855f7',
};

// Small colored dot icon for incidents
const makeIncidentIcon = (color, label) =>
  L.divIcon({
    className: 'cad-incident-marker',
    html: `<div style="
      display:flex;align-items:center;gap:4px;transform:translate(-50%,-100%);
      font-family:monospace;
    ">
      <div style="
        background:${color};color:#fff;font-size:10px;font-weight:700;
        padding:1px 4px;border-radius:2px;border:1px solid rgba(0,0,0,0.4);
        white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,0.3);
      ">${label}</div>
      <div style="
        width:0;height:0;border-left:6px solid transparent;
        border-right:6px solid transparent;border-top:8px solid ${color};
        filter:drop-shadow(0 1px 1px rgba(0,0,0,0.4));
      "></div>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });

// Truck-like icon for units
const makeUnitIcon = (unitNum, moving) =>
  L.divIcon({
    className: 'cad-unit-marker',
    html: `<div style="
      display:flex;align-items:center;gap:3px;transform:translate(-50%,-50%);
      font-family:monospace;
    ">
      <div style="
        background:${moving ? '#0ea5e9' : '#475569'};color:#fff;font-size:10px;
        font-weight:700;padding:2px 5px;border-radius:12px;border:2px solid #fff;
        box-shadow:0 2px 4px rgba(0,0,0,0.4);white-space:nowrap;
        ${moving ? 'animation:pulse 1.5s infinite;' : ''}
      ">\u25B2 ${unitNum}</div>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });

// linear interpolate between [lat,lng]
function lerp(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function timeToSec(t) {
  if (!t || !/^\d{2}:\d{2}:\d{2}$/.test(t)) return 0;
  const [h, m, s] = t.split(':').map(Number);
  return h * 3600 + m * 60 + s;
}

const ENR_ETA_SECONDS = 300; // 5 min avg to reach on scene

export default function MapPane({ units, incidents, selectedUnit, selectedIncident, onOpenIncident }) {
  // Precompute incident coords by id
  const incCoords = useMemo(() => {
    const map = {};
    (incidents || []).forEach((i) => {
      map[i.id] = geocodeAddress(i.puAddress);
    });
    return map;
  }, [incidents]);

  // Compute unit positions
  const unitPoints = useMemo(() => {
    return (units || []).map((u) => {
      const isEnr = u.status === 'ENR';
      const isDpt = u.status === 'DPT';
      const isOnScene = ['ARR', 'PTC', 'STG', 'AP', 'ENP'].includes(u.status);

      let pos = unitOriginFor(u.unit);
      let target = null;

      if (isEnr && u.inc && incCoords[u.inc]) {
        target = incCoords[u.inc];
        const t = Math.min(1, timeToSec(u.elapsed) / ENR_ETA_SECONDS);
        pos = lerp(pos, target, t);
      } else if (isDpt && u.destination && HOSPITAL_COORDS[u.destination]) {
        target = HOSPITAL_COORDS[u.destination];
        const origin = u.inc && incCoords[u.inc] ? incCoords[u.inc] : unitOriginFor(u.unit);
        const t = Math.min(1, timeToSec(u.elapsed) / ENR_ETA_SECONDS);
        pos = lerp(origin, target, t);
      } else if (isOnScene && u.inc && incCoords[u.inc]) {
        pos = incCoords[u.inc];
      }

      return { ...u, pos, target, moving: isEnr || isDpt };
    });
  }, [units, incCoords]);

  return (
    <div className="flex flex-col border border-slate-400 bg-white h-full relative">
      <style>{`
        @keyframes pulse { 0%,100%{transform:scale(1);} 50%{transform:scale(1.12);} }
        .leaflet-container { background:#e5efdc; font-family:inherit; }
        .leaflet-popup-content { margin: 6px 10px; font-family:monospace; font-size:11px; }
      `}</style>
      <MapContainer
        center={OTTAWA_CENTER}
        zoom={11}
        scrollWheelZoom
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Incident markers */}
        {(incidents || []).map((inc) => {
          const pos = incCoords[inc.id];
          if (!pos) return null;
          const color = PRI_COLOR[inc.priority] || PRI_COLOR.GREEN;
          const isSel = selectedIncident === inc.id;
          return (
            <Marker
              key={`inc-${inc.id}`}
              position={pos}
              icon={makeIncidentIcon(color, `#${inc.id}`)}
              eventHandlers={{
                click: () => onOpenIncident?.(inc),
              }}
            >
              <Tooltip direction="top" offset={[0, -14]}>
                <div style={{ fontFamily: 'monospace', fontSize: 11 }}>
                  <b>#{inc.id}</b> {inc.priority}<br/>
                  {inc.problemNature} @ {inc.puAddress || '(no address)'}<br/>
                  {inc.unitsAssigned && <span>Units: {inc.unitsAssigned}</span>}
                </div>
              </Tooltip>
            </Marker>
          );
        })}

        {/* Unit markers + route lines */}
        {unitPoints.map((u) => (
          <React.Fragment key={`unit-${u.id}`}>
            {u.target && (
              <Polyline
                positions={[u.pos, u.target]}
                pathOptions={{ color: '#0ea5e9', weight: 2, opacity: 0.6, dashArray: '4 4' }}
              />
            )}
            <Marker
              position={u.pos}
              icon={makeUnitIcon(u.unit, u.moving)}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                <div style={{ fontFamily: 'monospace', fontSize: 11 }}>
                  <b>{u.unit}</b> {u.pcl} {u.status}
                  {u.inc && <> \u2014 Inc #{u.inc}</>}<br/>
                  {u.destination && <>&rarr; {u.destination}<br/></>}
                  Elapsed: {u.elapsed}
                </div>
              </Tooltip>
            </Marker>
          </React.Fragment>
        ))}
      </MapContainer>

      {/* Status footer */}
      <div className="bg-slate-100 border-t border-slate-300 px-2 py-0.5 text-[10px] font-mono flex justify-between text-slate-700">
        <span>Ready</span>
        <div className="flex gap-3">
          <span>Units: {units?.length || 0}</span>
          <span>Incidents: {incidents?.length || 0}</span>
          {selectedUnit && <span>Selected Unit: <b>{selectedUnit}</b></span>}
          {selectedIncident && <span>Selected Inc: <b>{selectedIncident}</b></span>}
        </div>
      </div>
    </div>
  );
}
