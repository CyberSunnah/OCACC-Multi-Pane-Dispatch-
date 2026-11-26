import React from 'react';
import { Marker, Tooltip } from 'react-leaflet';
import L from 'leaflet';

const PRIORITY = {
  R: { icon: '/assets/siren-r.png', label: 'Red' },
  Y: { icon: '/assets/siren-y.png', label: 'Yellow' },
  G: { icon: '/assets/siren-g.png', label: 'Green' },
  P: { icon: '/assets/siren-p.png', label: 'Purple' },
  O: { icon: '/assets/siren-o.png', label: 'Orange' },
};
const W = 44;
const H = 52;

const iconCache = {};
const callIcon = (call) => {
  const k = `${call.id}-${call.priority}`;
  if (!iconCache[k]) {
    iconCache[k] = L.divIcon({
      className: '',
      iconSize: [W, H],
      iconAnchor: [W / 2, H / 2],
      html: `<div data-testid="call-marker-${call.id}" style="width:${W}px;display:flex;flex-direction:column;align-items:center;font-family:monospace;line-height:1.05">
        <img src="${PRIORITY[call.priority].icon}" style="width:34px;height:auto;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))" />
        <span style="background:#0f172a;color:#fff;font-weight:700;font-size:11px;padding:0 4px;border-radius:3px">${call.id}</span>
      </div>`,
    });
  }
  return iconCache[k];
};

export default function CallLayer({ calls }) {
  return calls.map((call) => (
    <Marker key={call.id} position={call.pos} icon={callIcon(call)} zIndexOffset={900}>
      <Tooltip direction="top" offset={[0, -H / 2]}>
        <span className="font-semibold">Call {call.id} &ndash; {PRIORITY[call.priority].label}</span>
        <span className="block text-[10px] text-slate-500">{call.location}</span>
      </Tooltip>
    </Marker>
  ));
}
