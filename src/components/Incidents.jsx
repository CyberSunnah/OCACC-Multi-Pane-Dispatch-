import React from 'react';
import { PRIORITY_COLORS } from '../mock/mock';
import { AlertTriangle } from 'lucide-react';

export default function Incidents({ incidents, selectedIncident, onSelectIncident, onOpenIncident }) {
  return (
    <div className="flex flex-col border border-slate-400 bg-white h-full">
      {/* Tabs */}
      <div className="flex bg-slate-200 border-b border-slate-400 text-[11px] font-mono">
        <button className="px-2 py-0.5 border-r border-slate-400 hover:bg-slate-100">Assigned Incidents</button>
        <button className="px-2 py-0.5 border-r border-slate-400 bg-white font-semibold -mb-px">SCAD Incidents</button>
        <button className="px-2 py-0.5 border-r border-slate-400 hover:bg-slate-100 flex items-center gap-1"><AlertTriangle size={11} className="text-yellow-600"/>CALLTAKER</button>
      </div>

      <div className="bg-slate-700 text-white px-2 py-0.5 text-[11px] font-semibold tracking-wide flex items-center justify-between">
        <span>Incidents</span>
        <div className="flex items-center gap-1 text-[10px] font-normal">
          <span>Quick Filter</span>
          <input className="h-4 w-32 border border-slate-400 px-1 text-black" />
        </div>
      </div>

      <div className="px-2 py-0.5 text-[11px] font-mono bg-white border-b border-slate-300 flex items-center gap-2">
        <AlertTriangle size={12} className="text-yellow-600" />
        <span>2 Notifications</span>
        <span className="ml-2">Showing 42 of 47 Incidents.</span>
        <span className="ml-auto bg-yellow-300 border border-slate-500 px-2">559</span>
        <span className="bg-orange-300 border border-slate-500 px-2">520</span>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-[10.5px] font-mono border-collapse">
          <thead className="sticky top-0 z-10">
            <tr className="bg-slate-200">
              {['ID','Units Assigned','Se','Response Plan','Problem Nature','PU Address','Premise','Access Code','City/Mun','Prim','Elapsed'].map(h => (
                <th key={h} className="border border-slate-400 px-1 py-0.5 text-left font-semibold whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {incidents.map((inc) => {
              const c = PRIORITY_COLORS[inc.priority] || PRIORITY_COLORS.GREEN;
              const isSel = selectedIncident === inc.id;
              return (
                <tr
                  key={inc.id}
                  onClick={() => onSelectIncident(inc.id)}
                  onDoubleClick={() => onOpenIncident?.(inc)}
                  className={`cursor-pointer ${isSel ? 'ring-2 ring-blue-500' : ''} hover:brightness-95`}
                  style={{ backgroundColor: c.bg, color: c.text }}
                >
                  <td className="border border-slate-400 px-1 font-semibold">{inc.id}</td>
                  <td className="border border-slate-400 px-1 whitespace-nowrap">{inc.unitsAssigned}</td>
                  <td className="border border-slate-400 px-1">{inc.sector}</td>
                  <td className="border border-slate-400 px-1 whitespace-nowrap">{inc.responsePlan}</td>
                  <td className="border border-slate-400 px-1">{inc.problemNature}</td>
                  <td className="border border-slate-400 px-1">{inc.puAddress}</td>
                  <td className="border border-slate-400 px-1">{inc.premise}</td>
                  <td className="border border-slate-400 px-1">{inc.accessCode}</td>
                  <td className="border border-slate-400 px-1">{inc.cityMun}</td>
                  <td className="border border-slate-400 px-1">{inc.prim}</td>
                  <td className="border border-slate-400 px-1">{inc.elapsed}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
