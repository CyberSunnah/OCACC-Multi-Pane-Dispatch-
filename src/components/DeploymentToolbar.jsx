import React from 'react';
import Powerline from './Powerline';

export default function DeploymentToolbar({ nav, buttons, onButton, onCommand, history, placeholder, lastResult, right }) {
  return (
    <div className="bg-slate-200 border-b border-slate-400 px-2 py-1.5 flex flex-col gap-1 font-mono" data-testid="deployment-toolbar">
      <div className="flex items-center gap-2">
        {nav}
        {buttons.map((b) => (
          <button
            key={b.key}
            onClick={() => onButton(b.key)}
            data-testid={`deployment-preset-${b.key}`}
            className={`px-3 h-7 text-[11px] font-semibold border border-slate-400 active:translate-y-px transition-colors ${b.active ? 'bg-[#0b1630] text-white' : 'bg-white hover:bg-slate-100'}`}
          >
            {b.label}
          </button>
        ))}
        <span className="text-[10px] font-semibold text-slate-700 px-1 whitespace-nowrap">&lt;1&gt; PowerLine</span>
        <div className="flex-1" data-testid="deployment-powerline">
          <Powerline label="PL1" onCommand={onCommand} history={history} isPrimary placeholder={placeholder} />
        </div>
        {right}
      </div>
      {lastResult && (
        <div data-testid="deployment-command-result" className={`text-[11px] px-1 ${lastResult.ok ? 'text-green-800' : 'text-red-700 font-semibold'}`}>
          &gt; {lastResult.cmd} &mdash; {lastResult.message}
        </div>
      )}
    </div>
  );
}

export const LiveStatus = ({ crewCount, users, connected }) => (
  <>
    <span className="text-[10px] text-slate-600 whitespace-nowrap" data-testid="deployment-crew-count">Crews: {crewCount}</span>
    <span
      data-testid="deployment-live-status"
      className={`flex items-center gap-1 text-[10px] font-semibold whitespace-nowrap ${connected ? 'text-green-800' : 'text-red-700'}`}
    >
      <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-600 animate-pulse' : 'bg-red-600'}`} />
      {connected ? `LIVE \u00b7 ${users} online` : 'OFFLINE'}
    </span>
  </>
);
