import React from 'react';
import { KIND_LABEL } from '../mock/regionalPriority';

const Shell = ({ title, children, wide }) => (
  <div className={`absolute top-3 right-3 z-[1000] bg-white/95 backdrop-blur border border-slate-300 rounded-xl shadow-lg px-4 py-3 font-mono ${wide ? 'w-80' : 'w-64'}`} data-testid="practice-panel">
    <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold">{title}</p>
    {children}
  </div>
);

const Progress = ({ placed, total }) => (
  <p className="text-2xl font-bold text-[#0b1630] mt-1" data-testid="practice-progress">{placed.length} / {total}</p>
);

export const AlphaPanel = ({ mode, placed, total, sector, misses }) => (
  <Shell title={mode === 'post' ? 'Post Practice' : 'Sector Practice'}>
    {mode === 'post' ? <Progress placed={placed} total={total} /> : (
      <>
        <p className="text-sm mt-1">Flashing sector:</p>
        <p className="text-xl font-bold text-red-700" data-testid="practice-sector">{sector}</p>
        <p className="text-xs text-slate-600 mt-1" data-testid="practice-misses">Posts on map: {placed.length} &middot; Wrong tries: {misses}</p>
      </>
    )}
  </Shell>
);

const UnitRow = ({ u, post }) => (
  <tr data-testid={`practice-unit-${u.unit}`} className={post ? 'text-green-800' : 'text-slate-800'}>
    <td className="font-bold pr-2">{u.unit}</td>
    <td className="pr-2">{KIND_LABEL[u.kind]}</td>
    <td className="pr-2">{u.station}</td>
    <td className="font-bold">{post ? `\u2192 ${post}` : '\u2014'}</td>
  </tr>
);

export const RegionalPanel = ({ mode, placed, total, round, filled, misses }) => {
  if (mode === 'post') return <Shell title="Post Practice"><Progress placed={placed} total={total} /></Shell>;
  if (!round) return null;
  const postOf = Object.fromEntries(Object.values(filled).map((f) => [f.unit, f.post]));
  return (
    <Shell title="Sector Practice" wide>
      <p className="text-xl font-bold text-red-700 mt-1" data-testid="practice-round">{round.service} &middot; {round.period} &middot; Level {round.level}</p>
      <p className="text-xs text-slate-600" data-testid="practice-round-hint">
        {round.ordered ? 'Assign ambulances in priority order; PRU to its post.' : 'Cover the sectors for this level (any order).'}
      </p>
      <table className="text-xs mt-2 w-full" data-testid="practice-units">
        <thead><tr className="text-slate-500 text-left"><th>Unit</th><th>Type</th><th>Stn</th><th>Post</th></tr></thead>
        <tbody>{round.units.map((u) => <UnitRow key={u.unit} u={u} post={postOf[u.unit]} />)}</tbody>
      </table>
      <p className="text-xs text-slate-600 mt-2" data-testid="practice-misses">Filled {Object.keys(filled).length}/{round.slots.length} &middot; Wrong tries: {misses}</p>
    </Shell>
  );
};
