import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import DeploymentToolbar from './DeploymentToolbar';
import { colorOf } from './DeploymentMap';
import { QuizStats, QuestionCard, StartCard } from './RoadsQuizHud';
import useRoadsQuiz from '../hooks/useRoadsQuiz';

const HIT_PX = 14;
const NO_LABEL_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';

const segDist = (p, a, b) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = dx || dy ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy))) : 0;
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
};

const ClickToAnswer = ({ roads, onHits }) => {
  const map = useMapEvents({
    click: (e) => {
      const p = map.latLngToContainerPoint(e.latlng);
      const hits = roads.features.filter((f) => f.geometry.coordinates.some((line) => {
        const pts = line.map(([lng, lat]) => map.latLngToContainerPoint([lat, lng]));
        return pts.some((pt, i) => i > 0 && segDist(p, pts[i - 1], pt) <= HIT_PX);
      })).map((f) => f.properties.id);
      onHits(hits);
    },
  });
  return null;
};

const FocusRoad = ({ feature, n, onlyIfHidden }) => {
  const map = useMap();
  useEffect(() => {
    if (!feature) return;
    const b = L.geoJSON(feature).getBounds();
    if (onlyIfHidden && map.getBounds().contains(b)) return;
    map.flyToBounds(b, { padding: [80, 80], maxZoom: 14, duration: 0.8 });
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
};

const highlightOf = (q) => {
  if (q.reveal) return { id: q.reveal.roadId, color: q.reveal.ok ? '#16a34a' : '#dc2626', cls: '' };
  if (q.question?.type === 'name') return { id: q.question.road.id, color: '#f97316', cls: 'road-pulse' };
  return null;
};

export default function RoadsQuizMap({ sectorsSrc, roadsSrc, roadsList, bestKey, center, zoom, title, subtitle, nav }) {
  const [sectors, setSectors] = useState(null);
  const [roads, setRoads] = useState(null);
  const [history, setHistory] = useState([]);
  useEffect(() => { fetch(sectorsSrc).then((r) => r.json()).then(setSectors); }, [sectorsSrc]);
  useEffect(() => { fetch(roadsSrc).then((r) => r.json()).then(setRoads); }, [roadsSrc]);

  const available = useMemo(() => new Set(roads ? roads.features.map((f) => f.properties.id) : []), [roads]);
  const q = useRoadsQuiz(available, roadsList, bestKey);
  const hl = highlightOf(q);
  const hlFeature = hl && roads ? roads.features.find((f) => f.properties.id === hl.id) : null;
  const polygons = useMemo(() => (sectors ? { type: 'FeatureCollection', features: sectors.features.filter((f) => f.geometry.type !== 'Point') } : null), [sectors]);

  const [hint, setHint] = useState(null);
  useEffect(() => { setHint(null); }, [q.question?.n]);
  const onCommand = (cmd) => {
    setHistory((h) => [...h, cmd]);
    const used = q.answerText(cmd);
    setHint(used || q.status !== 'playing' ? null : { cmd, ok: false, message: 'For "Find this road" questions, click the road on the map' });
  };

  return (
    <div className="absolute inset-0 overflow-hidden flex flex-col" data-testid="roads-quiz">
      <DeploymentToolbar
        nav={nav}
        buttons={[{ key: 'start', label: q.status === 'playing' ? 'Restart Quiz' : 'Start Quiz', active: q.status === 'playing' }]}
        onButton={q.start}
        onCommand={onCommand}
        history={history}
        placeholder="Type the road name (no street type needed), e.g. Bank, Hunt Club, 417"
        lastResult={q.question?.type === 'find' && !q.reveal ? hint : null}
      />
      <div className="relative flex-1">
        <MapContainer center={center} zoom={zoom} minZoom={zoom - 1} scrollWheelZoom doubleClickZoom={false} style={{ height: '100%', width: '100%' }}>
          <TileLayer attribution="Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors" maxZoom={16} url={NO_LABEL_TILES} />
          {polygons && <GeoJSON data={polygons} interactive={false} style={(f) => ({ color: colorOf(f), weight: 1, fillOpacity: 0.05, opacity: 0.5 })} />}
          {roads && <GeoJSON data={roads} interactive={false} style={{ color: '#475569', weight: 2.5, opacity: 0.55 }} />}
          {hlFeature && (
            <GeoJSON
              key={`${hl.id}-${hl.color}`}
              data={hlFeature}
              interactive={false}
              style={{ color: hl.color, weight: 7, opacity: 0.9, className: hl.cls }}
            />
          )}
          {roads && <ClickToAnswer roads={roads} onHits={q.answerClick} />}
          <FocusRoad
            feature={q.question?.type === 'name' || q.reveal ? hlFeature : null}
            onlyIfHidden={!!q.reveal?.ok}
            n={`${q.question?.n}-${q.reveal ? 'r' : 'q'}`}
          />
        </MapContainer>
        {q.status === 'playing' && <QuestionCard q={q} />}
        {q.status !== 'idle' && <QuizStats q={q} />}
        {q.status !== 'playing' && <StartCard q={q} title={title} subtitle={subtitle} />}
      </div>
    </div>
  );
}
