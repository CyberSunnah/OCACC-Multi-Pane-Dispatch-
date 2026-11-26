import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, Marker, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import StationMarkers from './StationMarkers';
import CrewLayer from './CrewLayer';
import DeploymentToolbar from './DeploymentToolbar';
import { colorOf, labelIcon, FitBounds } from './DeploymentMap';
import { AlphaPanel, RegionalPanel } from './PracticePanels';
import { ALPHA_STATIONS, REGIONAL_STATIONS, STATION_TYPES } from '../mock/stations';
import useBasesPractice from '../hooks/useBasesPractice';
import useRegionalPractice from '../hooks/useRegionalPractice';

const NONE = new Set();
const BUTTONS = [{ key: 'post', label: 'Post Practice' }, { key: 'sector', label: 'Sector Practice' }];

const WrongMarker = ({ wrong, stations }) => {
  const s = stations.find((x) => x.code === wrong.code);
  const icon = L.divIcon({
    className: '',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `<div data-testid="wrong-post-${s.code}" class="wrong-post-flash" style="width:44px;height:44px;border-radius:9999px;border:3px solid #dc2626;background:rgba(220,38,38,.35);display:flex;align-items:center;justify-content:center">
      <img src="${STATION_TYPES[s.type].icon}" style="width:30px;height:30px" /></div>`,
  });
  return (
    <Marker key={wrong.at} position={s.pos} icon={icon} zIndexOffset={2000}>
      <Tooltip permanent direction="top" offset={[0, -22]} className="!bg-red-600 !text-white !border-red-700 font-bold">{s.code}</Tooltip>
    </Marker>
  );
};

function PracticeMapView({ src, nav, p, stations, placeholder, Panel }) {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  useEffect(() => { fetch(src).then((r) => r.json()).then(setData); }, [src]);

  const polygons = useMemo(() => (data ? { type: 'FeatureCollection', features: data.features.filter((f) => f.geometry.type !== 'Point') } : null), [data]);
  const labels = useMemo(() => (data ? data.features.filter((f) => f.properties.label) : []), [data]);
  const showSectors = p.mode !== 'post';
  const shown = p.visibleCodes ? stations.filter((s) => p.visibleCodes.includes(s.code)) : stations;
  const flashKey = p.flashSectors.join('|');

  const runCommand = (cmd) => { setHistory((h) => [...h, cmd]); p.command(cmd); };

  return (
    <div className="absolute inset-0 overflow-hidden flex flex-col" data-testid="bases-practice-map">
      <DeploymentToolbar
        nav={nav}
        buttons={BUTTONS.map((b) => ({ ...b, active: p.mode === b.key }))}
        onButton={p.start}
        onCommand={runCommand}
        history={history}
        placeholder={placeholder}
        lastResult={p.lastResult}
      />
      <div className="relative flex-1">
        <MapContainer center={[45.3, -75.2]} zoom={9} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
          <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {showSectors && polygons && (
            <GeoJSON
              key={`${p.mode}-${flashKey}`}
              data={polygons}
              style={(f) => {
                const hot = p.flashSectors.includes(f.properties.title);
                return { color: colorOf(f), fillColor: colorOf(f), weight: hot ? 4 : 2, fillOpacity: hot ? 0.55 : 0.2, className: hot ? 'sector-flash' : '' };
              }}
            />
          )}
          {showSectors && labels.map((f) => (
            <Marker key={f.properties.title} position={[f.geometry.coordinates[1], f.geometry.coordinates[0]]} icon={labelIcon}>
              <Tooltip permanent direction="center" className="font-bold">{f.properties.title}</Tooltip>
            </Marker>
          ))}
          <FitBounds data={data} />
          <StationMarkers hidden={NONE} stations={shown} />
          <CrewLayer crews={p.crews} />
          {p.wrong && <WrongMarker wrong={p.wrong} stations={stations} />}
        </MapContainer>
        {p.mode !== 'browse' && <Panel {...p} />}
      </div>
    </div>
  );
}

export function AlphaBasesPractice(props) {
  const p = useBasesPractice();
  return <PracticeMapView {...props} p={p} stations={ALPHA_STATIONS} placeholder="ENP 4172 <post>  (e.g. ENP 4172 OTCAT)" Panel={AlphaPanel} />;
}

export function RegionalBasesPractice(props) {
  const p = useRegionalPractice();
  return <PracticeMapView {...props} p={p} stations={REGIONAL_STATIONS} placeholder="ENP <unit> <post>  (e.g. ENP 4172 SDCOR)" Panel={RegionalPanel} />;
}
