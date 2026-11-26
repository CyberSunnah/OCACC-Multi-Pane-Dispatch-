import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, Marker, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ChevronDown, ChevronUp } from 'lucide-react';
import StationMarkers from './StationMarkers';
import { STATION_TYPES, STATIONS_BY_REGION } from '../mock/stations';
import CrewLayer from './CrewLayer';
import CallLayer from './CallLayer';
import DeploymentToolbar, { LiveStatus } from './DeploymentToolbar';
import useDeploymentSync from '../hooks/useDeploymentSync';
import { DEPLOYMENT_PRESETS } from '../mock/deploymentPresets';
import DayExercisePanel, { exerciseClockMs } from './DayExercisePanel';

const DEFAULT_FILL = '#1d4ed8';
export const colorOf = (f) => f.properties.fill || DEFAULT_FILL;
export const labelIcon = L.divIcon({ className: '', html: '', iconSize: [0, 0] });

export const FitBounds = ({ data }) => {
  const map = useMap();
  useEffect(() => {
    if (data) map.fitBounds(L.geoJSON(data).getBounds(), { padding: [20, 20] });
  }, [data, map]);
  return null;
};

const ToggleRow = ({ checked, onChange, testId, swatch, label }) => (
  <label className="flex items-center gap-2 py-1 text-sm cursor-pointer select-none">
    <input type="checkbox" checked={checked} onChange={onChange} data-testid={testId} />
    {swatch}
    <span className="text-slate-800">{label}</span>
  </label>
);

const AreaList = ({ areas, hidden, onToggle, stationTypes }) => {
  const [open, setOpen] = useState(true);
  return (
    <div className="absolute top-3 right-3 z-[1000] bg-white/95 backdrop-blur border border-slate-300 rounded-xl shadow-lg w-56" data-testid="deployment-area-list">
      <button
        onClick={() => setOpen((o) => !o)}
        data-testid="deployment-legend-toggle"
        aria-expanded={open}
        className="w-full flex items-center justify-between px-3 py-2 text-xs uppercase tracking-widest text-slate-600 font-semibold hover:bg-slate-100 rounded-xl transition-colors"
      >
        Legend {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {open && (
        <div className="px-3 pb-3" data-testid="deployment-legend-body">
          <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold mb-1">Areas</p>
          {areas.map((a) => (
            <ToggleRow
              key={a.title}
              checked={!hidden.has(a.title)}
              onChange={() => onToggle(a.title)}
              testId={`deployment-toggle-${a.title.toLowerCase().replace(/\s+/g, '-')}`}
              swatch={<span className="w-3 h-3 rounded-sm border border-slate-500" style={{ background: a.color }} />}
              label={a.title}
            />
          ))}
          <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold mt-3 mb-1">Stations</p>
          {Object.entries(STATION_TYPES).filter(([key]) => stationTypes.has(key)).map(([key, t]) => (
            <ToggleRow key={key} checked={!hidden.has(key)} onChange={() => onToggle(key)} testId={`deployment-toggle-${key}`} swatch={<img src={t.icon} alt="" className="w-5 h-5" />} label={t.label} />
          ))}
        </div>
      )}
    </div>
  );
};

export default function DeploymentMap({ src, region, nav }) {
  const [data, setData] = useState(null);
  const [hidden, setHidden] = useState(new Set());

  useEffect(() => { fetch(src).then((r) => r.json()).then(setData); }, [src]);

  const polygons = useMemo(() => (data ? data.features.filter((f) => f.geometry.type !== 'Point') : []), [data]);
  const labels = useMemo(() => (data ? data.features.filter((f) => f.properties.label) : []), [data]);
  const areas = polygons.map((f) => ({ title: f.properties.title, color: colorOf(f) }));
  const polyTitles = new Set(areas.map((a) => a.title));
  const shownLabels = labels.filter((f) => (polyTitles.has(f.properties.title) ? !hidden.has(f.properties.title) : !hidden.has('SDG')));
  const shown = { type: 'FeatureCollection', features: polygons.filter((f) => !hidden.has(f.properties.title)) };

  const toggle = (t) => setHidden((prev) => { const n = new Set(prev); n.has(t) ? n.delete(t) : n.add(t); return n; });

  const { crews, calls, users, connected, lastResult, send, exercise } = useDeploymentSync(region);
  const flash = new Set(exercise.active ? exercise.flash || [] : []);
  const exerciseAction = (action) => send({ type: 'exercise', action, period: exercise.period });
  const [history, setHistory] = useState([]);

  const runCommand = (cmd) => {
    setHistory((h) => [...h, cmd]);
    send({ type: 'command', cmd });
  };

  const loadPreset = (key) => {
    const period = { day: 'Day', night: 'Night' }[key];
    if (period && (region === 'regional' || period === 'Day')) { send({ type: 'exercise', action: 'start', period }); return; }
    if (exercise.active) return;
    const p = DEPLOYMENT_PRESETS[key];
    const message = p.commands.length ? `${p.label} preset loaded` : `${p.label} preset is not built yet \u2013 map cleared`;
    send({ type: 'preset', label: p.label, commands: p.commands, message });
  };

  const onEach = (f, layer) => {
    layer.bindTooltip(f.properties.title, { sticky: true });
    layer.on({
      mouseover: () => layer.setStyle({ fillOpacity: 0.6, weight: 3 }),
      mouseout: () => layer.setStyle({ fillOpacity: 0.3, weight: 2 }),
    });
  };

  return (
    <div className="absolute inset-0 overflow-hidden flex flex-col" data-testid="deployment-map">
      <DeploymentToolbar
        nav={nav}
        buttons={Object.entries(DEPLOYMENT_PRESETS).map(([key, p]) => ({ key, label: p.label, active: exercise.active && key === (exercise.period || '').toLowerCase() }))}
        onButton={loadPreset}
        onCommand={runCommand}
        history={history}
        placeholder={exercise.active ? `${exercise.period} exercise | NTF 4172 331 | AP / ENP <unit> <post>` : 'FRT 4178 PRROC, PRU, 1800 | CALL Y, 2475 Don Reid Dr | NTF 4178 331 | ENR / ARR / OTF / OD 4178 | AP / ENP / BSE 4178 PRCAS'}
        lastResult={lastResult}
        right={<LiveStatus crewCount={crews.length} users={users} connected={connected} />}
      />
      <div className="relative flex-1">
      <MapContainer center={[45.25, -75.0]} zoom={9} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {data && (
          <GeoJSON
            key={[...hidden, '#', ...flash].join('|')}
            data={shown}
            style={(f) => (flash.has(f.properties.title)
              ? { color: '#dc2626', fillColor: '#dc2626', weight: 4, fillOpacity: 0.6, className: 'sector-flash' }
              : { color: colorOf(f), fillColor: colorOf(f), weight: 2, fillOpacity: 0.3 })}
            onEachFeature={onEach}
          />
        )}
        {shownLabels.map((f) => (
          <Marker key={f.properties.title} position={[f.geometry.coordinates[1], f.geometry.coordinates[0]]} icon={labelIcon}>
            <Tooltip permanent direction="center" className="font-bold">{f.properties.title}</Tooltip>
          </Marker>
        ))}
        <FitBounds data={data} />
        <StationMarkers hidden={hidden} stations={STATIONS_BY_REGION[region]} />
        <CallLayer calls={calls} />
        <CrewLayer crews={crews} clockMs={exercise.active ? (n) => exerciseClockMs(exercise, n) : undefined} />
      </MapContainer>
      {exercise.active && <DayExercisePanel ex={exercise} onAction={exerciseAction} />}
      {data && <AreaList areas={areas} hidden={hidden} onToggle={toggle} stationTypes={new Set(STATIONS_BY_REGION[region].map((s) => s.type))} />}
      </div>
    </div>
  );
}
