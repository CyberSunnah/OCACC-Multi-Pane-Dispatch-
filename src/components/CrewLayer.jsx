import React, { useEffect, useState } from 'react';
import { Marker, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { crewPos, isMoving } from '../utils/deploymentCommands';

const IMG = { PRU: '/assets/pru-logo.png', Sierra: '/assets/pru-logo.png', SIERRA: '/assets/pru-logo.png', ATU: '/assets/ambulance-logo.png', PTU: '/assets/ambulance-logo.png' };
const STATUS_BG = { BSE: '#15803d', AP: '#b45309', ENP: '#1d4ed8', NTF: '#7c3aed', ENR: '#dc2626', OTF: '#0e7490', AVA: '#0f172a' };
const W = 64;
const H = 74;

export const eosSoon = (eos, nowMs) => {
  const d = new Date(nowMs);
  const nowMin = d.getHours() * 60 + d.getMinutes();
  const eosMin = Number(eos.slice(0, 2)) * 60 + Number(eos.slice(2));
  let diff = eosMin - nowMin;
  if (diff > 720) diff -= 1440;
  if (diff <= -720) diff += 1440;
  return diff <= 60;
};

const EOS_STYLE = 'background:rgba(255,255,255,.92);color:#334155';
const EOS_WARN = 'background:#dc2626;color:#fff;font-weight:700;animation:eosFlash 1s steps(2,start) infinite';

const iconCache = {};
const crewIcon = (c, offsetX, warn) => {
  const k = [c.unit, c.type, c.status, c.station, c.eos, offsetX, warn].join('|');
  if (!iconCache[k]) iconCache[k] = buildIcon(c, offsetX, warn);
  return iconCache[k];
};

const buildIcon = (c, offsetX, warn) => L.divIcon({
  className: '',
  iconSize: [W, H],
  iconAnchor: [W / 2 - offsetX, H / 2],
  html: `<div data-testid="crew-marker-${c.unit}" style="width:${W}px;display:flex;flex-direction:column;align-items:center;font-family:monospace;line-height:1.05;pointer-events:auto">
    <span style="background:${STATUS_BG[c.status]};color:#fff;font-weight:700;font-size:11px;padding:0 4px;border-radius:3px" title="${c.status}">${c.unit}</span>
    <img src="${IMG[c.type]}" style="width:${['PRU', 'Sierra', 'SIERRA'].includes(c.type) ? 40 : 46}px;height:auto;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))" />
    <span style="background:rgba(255,255,255,.92);font-size:10px;font-weight:700;padding:0 3px;border-radius:2px;color:#0f172a">${c.station}</span>
    <span data-testid="crew-eos-${c.unit}" data-eos-warning="${warn}" style="${warn ? EOS_WARN : EOS_STYLE};font-size:10px;padding:0 3px;border-radius:2px">${c.eos}</span>
  </div>`,
});

export default function CrewLayer({ crews, clockMs }) {
  const [now, setNow] = useState(Date.now());
  const anyMoving = crews.some((c) => isMoving(c, now));
  useEffect(() => {
    if (!anyMoving) return undefined;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [anyMoving, crews]);
  useEffect(() => { setNow(Date.now()); }, [crews]);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const stackIdx = {};
  return crews.filter((c) => c.status !== 'ARR').map((c) => {
    const pos = crewPos(c, now);
    const key = pos.map((v) => v.toFixed(4)).join(',');
    const idx = (stackIdx[key] = (stackIdx[key] ?? -1) + 1);
    return (
      <React.Fragment key={c.unit}>
        {c.to && isMoving(c, now) && (
          <Polyline positions={[pos, c.to]} pathOptions={{ color: STATUS_BG[c.status], weight: 2, dashArray: '6 4' }} />
        )}
        <Marker position={pos} icon={crewIcon(c, idx * (W - 6), eosSoon(c.eos, clockMs ? clockMs(now) : now))} zIndexOffset={1000 + idx} />
      </React.Fragment>
    );
  });
}
