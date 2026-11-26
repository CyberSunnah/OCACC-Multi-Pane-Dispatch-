import React, { useState } from 'react';
import CADHeader from './CADHeader';
import UnitQueue from './UnitQueue';
import PendingIncidents from './PendingIncidents';
import Incidents from './Incidents';
import Powerline from './Powerline';
import useStatusDrill from '../hooks/useStatusDrill';
import { STAGES } from '../mock/statusDrill';

const fmt = (secs) => [3600, 60, 1].map((d) => String(Math.floor(secs / d) % (d === 3600 ? 100 : 60)).padStart(2, '0')).join(':');
const withElapsed = (rows) => rows.map((r) => ({ ...r, elapsed: fmt(r.secs) }));

const FEEDBACK_STYLE = {
  ok: 'bg-green-100 border-green-600 text-green-800',
  bad: 'bg-red-100 border-red-600 text-red-800',
  reveal: 'bg-amber-100 border-amber-600 text-amber-900',
  info: 'bg-slate-100 border-slate-500 text-slate-700',
};

function StagesIntro({ onStart }) {
  return (
    <div className="absolute inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-6" data-testid="status-drill-intro">
      <div className="bg-white border border-slate-500 shadow-2xl max-w-2xl w-full font-mono">
        <div className="bg-slate-700 text-white px-3 py-1.5 text-sm font-semibold">The stages of a call</div>
        <div className="p-4 text-[12px] text-slate-800 space-y-3">
          <p>The unit queue shows one unit in every status. These are all the stages a unit goes through on a call:</p>
          <ol className="space-y-1">
            {STAGES.map((st) => (
              <li key={st.code} className="flex gap-2"><span className="font-bold w-10">{st.code}</span><span className="font-semibold w-40">{st.name}</span><span className="text-slate-600 flex-1">{st.info}</span></li>
            ))}
          </ol>
          <p className="font-semibold">Order: AVA → NTF → ENR → (STG) → ARR → (PTC) → DPT → ARD → TOC → AVA</p>
          <p>You will be asked to move one unit at a time to its next proper status using the Powerline (e.g. <b>ENR 4127</b>). When a unit has been AVA for 20 seconds, a new call appears in Pending Incidents — NTF the unit on it (<b>NTF 4127 532</b>).</p>
          <button onClick={onStart} data-testid="status-drill-start-btn" className="px-4 py-1.5 bg-slate-700 text-white font-semibold hover:bg-slate-800 transition-colors">Start</button>
        </div>
      </div>
    </div>
  );
}

function TaskBar({ d, nav, onShowStages }) {
  const task = d.task;
  const text = !task ? 'Waiting for the next task…' : task.type === 'ntf'
    ? `Unit ${task.unit} has been AVA for 20 seconds. NTF it on the new call in the Pending Incidents queue.`
    : `Move unit ${task.unit} to its next proper status.`;
  return (
    <div className="flex items-center gap-2 px-2 py-1 bg-slate-100 border-b border-slate-400 text-[12px] font-mono">
      {nav}
      <div className="px-2 py-1 bg-yellow-200 border border-slate-500 font-semibold" data-testid="status-drill-task">{text}</div>
      {d.feedback && <div className={`px-2 py-1 border ${FEEDBACK_STYLE[d.feedback.kind]}`} data-testid="status-drill-feedback">{d.feedback.text}</div>}
      <div className="ml-auto flex items-center gap-2">
        <span className="px-2 py-1 bg-green-200 border border-slate-500" data-testid="status-drill-correct">Correct: {d.score.correct}</span>
        <span className="px-2 py-1 bg-red-200 border border-slate-500" data-testid="status-drill-mistakes">Mistakes: {d.score.mistakes}</span>
        <button onClick={onShowStages} data-testid="status-drill-stages-btn" className="px-2 py-1 border border-slate-500 bg-white hover:bg-slate-200">Stages</button>
        <button onClick={d.reset} data-testid="status-drill-reset-btn" className="px-2 py-1 border border-red-600 bg-red-50 text-red-700 hover:bg-red-100">Reset</button>
      </div>
    </div>
  );
}

export default function StatusDrill({ nav }) {
  const d = useStatusDrill();
  const [history, setHistory] = useState([]);
  const [showStages, setShowStages] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const onCommand = (cmd) => { setHistory((h) => [...h, cmd]); d.submit(cmd); };
  const begin = () => { setShowStages(false); if (!d.started) d.start(); };
  return (
    <div className="relative h-screen w-screen flex flex-col bg-slate-100 overflow-hidden font-mono text-slate-900" data-testid="status-drill">
      <CADHeader title="Incident Fundamentals — Basics" />
      <div className="flex gap-1 px-1 py-1 bg-slate-200 border-b border-slate-400" data-testid="status-drill-powerline">
        <div className="text-[10px] text-slate-700 font-semibold flex items-center px-1">&lt;1&gt; PowerLine</div>
        <Powerline label="PL1" onCommand={onCommand} history={history} isPrimary placeholder="F12 focus | e.g. ENR 4127 | NTF 4127 532 | DPT 4127 /CIV,,,,1,1,COMMENT" />
      </div>
      <TaskBar d={d} nav={nav} onShowStages={() => setShowStages(true)} />
      <div className="flex-1 grid grid-cols-12 gap-1 p-1 overflow-hidden">
        <div className="col-span-7 overflow-hidden" data-testid="status-drill-units">
          <UnitQueue units={withElapsed(d.units)} selectedUnit={selectedUnit} onSelectUnit={setSelectedUnit} hideControls />
        </div>
        <div className="col-span-5 flex flex-col gap-1 overflow-hidden">
          <div className="h-2/5 overflow-hidden" data-testid="status-drill-pending">
            <PendingIncidents pending={withElapsed(d.pending)} lowAcuity={[]} />
          </div>
          <div className="flex-1 overflow-hidden" data-testid="status-drill-incidents">
            <Incidents incidents={withElapsed(d.incidents)} selectedIncident={selectedIncident} onSelectIncident={setSelectedIncident} />
          </div>
        </div>
      </div>
      {(!d.started || showStages) && <StagesIntro onStart={begin} />}
    </div>
  );
}
