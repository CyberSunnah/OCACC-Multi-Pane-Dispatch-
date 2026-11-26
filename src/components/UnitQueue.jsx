import React, { useState, useMemo } from 'react';
import { AlertTriangle, Bell, Play, Pause, RotateCcw, Rewind, ChevronUp, ChevronDown } from 'lucide-react';

// Grayscale by availability: lighter = MORE available for redirect
// Lighter grays: NTF, ENR, STG, AVA, AP, ENP, BSE, LA
// Darker grays: ARR, PTC, DPT, ARD, TOC, NRP, ERP, ARP
const STATUS_GRAY = {
  AVA:  '#ffffff',
  BSE:  '#f8fafc',
  LA:   '#f1f5f9',
  NTF:  '#e2e8f0',
  ENR:  '#cbd5e1',
  STG:  '#b8c2cf',
  AP:   '#a3aebd',
  ENP:  '#94a3b8',
  ARR:  '#7a8698',
  PTC:  '#6b7686',
  DPT:  '#5c6675',
  ARD:  '#4e5866',
  TOC:  '#414957',
  NRP:  '#353c48',
  ERP:  '#2b313b',
  ARP:  '#1f2530',
};

const getRowStyle = (status) => {
  const bg = STATUS_GRAY[status] || '#ffffff';
  // pick text color for contrast
  const darkStatuses = ['ARR','PTC','DPT','ARD','TOC','NRP','ERP','ARP'];
  const text = darkStatuses.includes(status) ? '#f8fafc' : '#0f172a';
  return { backgroundColor: bg, color: text };
};

const timeToSec = (t) => {
  if (!t || !/^\d{2}:\d{2}:\d{2}$/.test(t)) return 0;
  const [h, m, s] = t.split(':').map(Number);
  return h * 3600 + m * 60 + s;
};

// column definitions: label + sort key on unit object
const COLUMNS = [
  { key: null,               label: '',                 align: 'left' },
  { key: 'unit',             label: 'Unit',             align: 'left' },
  { key: 'pcl',              label: 'PC',               align: 'left' },
  { key: 'up',               label: 'TCT.',             align: 'left' },
  { key: 'crew',             label: 'UP',               align: 'left', numeric: true },
  { key: 'inc',              label: 'Inc',              align: 'left' },
  { key: 'status',           label: 'Status',           align: 'left' },
  { key: null,               label: 'OOS C',            align: 'left' },
  { key: 'note',             label: 'Note',             align: 'left' },
  { key: 'currentLocation',  label: 'Current Location', align: 'left' },
  { key: 'city',             label: 'City',             align: 'left' },
  { key: 'destination',      label: 'Destination',      align: 'left' },
  { key: 'crew',             label: 'Crew',             align: 'left', numeric: true },
  { key: 'elapsed',          label: 'Elapsed',          align: 'left' },
  { key: 'shiftEnd',         label: 'Shift End',        align: 'left' },
  { key: 'homeStation',      label: 'Home Station',     align: 'left' },
];

export default function UnitQueue({
  units,
  selectedUnit,
  onSelectUnit,
  onOpenUnit,
  onScenario,
  onReset,
  onPauseToggle,
  onBack10,
  isPlaying,
  activeScenario,
  pps,
  onPpsChange,
  hideControls,
}) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc'); // asc | desc

  const handleSort = (key) => {
    if (!key) return;
    if (sortKey === key) {
      // toggle asc -> desc -> off
      if (sortDir === 'asc') setSortDir('desc');
      else { setSortKey(null); setSortDir('asc'); }
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sortedUnits = useMemo(() => {
    if (!sortKey) return units;
    const col = COLUMNS.find((c) => c.key === sortKey);
    const numeric = col?.numeric;
    const arr = [...units];
    arr.sort((a, b) => {
      const av = a[sortKey] ?? '';
      const bv = b[sortKey] ?? '';
      let cmp;
      if (numeric) {
        cmp = Number(av || 0) - Number(bv || 0);
      } else {
        // try numeric-string compare first for values like unit numbers, inc numbers
        const an = Number(av); const bn = Number(bv);
        if (!Number.isNaN(an) && !Number.isNaN(bn) && String(av).trim() !== '' && String(bv).trim() !== '') {
          cmp = an - bn;
        } else {
          cmp = String(av).localeCompare(String(bv));
        }
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return arr;
  }, [units, sortKey, sortDir]);

  return (
    <div className="flex flex-col border border-slate-400 bg-white h-full">
      {/* Scenario control bar */}
      {!hideControls && <div className="flex items-center gap-2 bg-slate-200 border-b border-slate-400 px-2 py-1 text-[11px] font-mono">
        {[1, 2, 3].map((n) => (
          <button
            key={n}
            onClick={() => onScenario?.(n)}
            className={`px-3 py-1 border border-slate-500 rounded-sm text-[11px] font-semibold transition-colors ${
              activeScenario === n
                ? 'bg-slate-700 text-white'
                : 'bg-white text-slate-800 hover:bg-slate-100'
            }`}
          >
            Scenario {n}
          </button>
        ))}

        <div className="h-6 w-px bg-slate-400 mx-1" />

        <label className="flex items-center gap-1 text-slate-700 font-semibold">
          PPS
          <input
            value={pps}
            onChange={(e) => onPpsChange?.(e.target.value.slice(0, 5))}
            maxLength={5}
            placeholder="12345"
            className="h-6 w-16 border border-slate-500 rounded-sm px-1 text-[11px] font-mono uppercase tracking-wider"
          />
        </label>

        <div className="h-6 w-px bg-slate-400 mx-1" />

        <button
          onClick={onBack10}
          className="flex items-center gap-1 px-2 py-1 border border-slate-500 rounded-sm bg-white hover:bg-slate-100 text-[11px] font-semibold"
          title="Rewind audio 10 seconds"
        >
          <Rewind size={12} /> Back 10
        </button>
        <button
          onClick={onPauseToggle}
          className="flex items-center gap-1 px-2 py-1 border border-slate-500 rounded-sm bg-white hover:bg-slate-100 text-[11px] font-semibold"
          title={isPlaying ? 'Pause audio' : 'Play audio'}
        >
          {isPlaying ? <Pause size={12} /> : <Play size={12} />}
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button
          onClick={onReset}
          className="flex items-center gap-1 px-2 py-1 border border-red-600 rounded-sm bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-semibold ml-auto"
          title="Clear all units and calls"
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>}

      {/* Title bar */}
      <div className="flex items-center justify-between bg-slate-100 border-b border-slate-300 px-2 py-0.5 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700">Units</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-700">Multi-Unit Status Change</span>
          <span className="text-slate-500">Quick Filter</span>
          <input className="h-4 w-32 border border-slate-400 px-1 text-[11px]" />
        </div>
      </div>

      {/* Counter */}
      <div className="flex items-center gap-2 px-2 py-0.5 bg-white border-b border-slate-200 text-[11px] font-mono">
        <AlertTriangle size={12} className="text-yellow-600" />
        <span>1 Notification</span>
        <span className="ml-4 text-slate-600">Showing 21 of 165 Units.</span>
        <span className="ml-auto bg-yellow-300 border border-slate-500 px-2">4177</span>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-[10.5px] font-mono border-collapse">
          <thead className="sticky top-0 z-10">
            <tr className="bg-slate-200 text-slate-800">
              {COLUMNS.map((col, idx) => {
                const isActive = col.key && sortKey === col.key;
                return (
                  <th
                    key={idx}
                    onClick={() => handleSort(col.key)}
                    className={`border border-slate-400 px-1 py-0.5 text-left font-semibold whitespace-nowrap ${col.key ? 'cursor-pointer hover:bg-slate-300 select-none' : ''} ${isActive ? 'bg-slate-300' : ''}`}
                    title={col.key ? `Sort by ${col.label}` : ''}
                  >
                    <span className="inline-flex items-center gap-0.5">
                      {col.label}
                      {isActive && (sortDir === 'asc' ? <ChevronUp size={10}/> : <ChevronDown size={10}/>)}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedUnits.map((u) => {
              const rowStyle = getRowStyle(u.status);
              const isSel = selectedUnit === u.unit;
              const elapsedSec = timeToSec(u.elapsed);
              const sinceReset = elapsedSec - (u.elapsedAtLastReset || 0);
              const alert = sinceReset >= (u.blinkThreshold || 1200);
              return (
                <tr
                  key={u.id}
                  data-testid={`unit-row-${u.unit}`}
                  onClick={() => onSelectUnit(u.unit)}
                  onDoubleClick={() => onOpenUnit?.(u)}
                  className={`cursor-pointer ${isSel ? 'ring-2 ring-blue-500' : ''} hover:brightness-110`}
                  style={rowStyle}
                >
                  <td className="border border-slate-400 px-1 text-center">
                    <Bell
                      size={12}
                      className={alert ? 'text-red-600 animate-pulse' : ''}
                      fill={alert ? '#dc2626' : 'none'}
                    />
                  </td>
                  <td className="border border-slate-400 px-1 font-semibold">{u.unit}</td>
                  <td className="border border-slate-400 px-1">{u.pcl}</td>
                  <td className="border border-slate-400 px-1 uppercase">{u.up.slice(0,6)}</td>
                  <td className="border border-slate-400 px-1">{u.crew}</td>
                  <td className="border border-slate-400 px-1 font-semibold">{u.inc}</td>
                  <td className="border border-slate-400 px-1 font-semibold">{u.status}</td>
                  <td className="border border-slate-400 px-1"></td>
                  <td className="border border-slate-400 px-1">{u.note}</td>
                  <td className="border border-slate-400 px-1 whitespace-nowrap">{u.currentLocation}</td>
                  <td className="border border-slate-400 px-1">{u.city}</td>
                  <td className="border border-slate-400 px-1">{u.destination}</td>
                  <td className="border border-slate-400 px-1 text-center">{u.crew}</td>
                  <td className="border border-slate-400 px-1">{u.elapsed}</td>
                  <td className="border border-slate-400 px-1 whitespace-nowrap">{u.shiftEnd}</td>
                  <td className="border border-slate-400 px-1 whitespace-nowrap">{u.homeStation}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
