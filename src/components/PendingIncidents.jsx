import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { PRIORITY_COLORS } from '../mock/mock';

export default function PendingIncidents({ pending, lowAcuity, onOpenIncident }) {
  return (
    <div className="flex flex-col border border-slate-400 bg-white h-full">
      {/* Header bar */}
      <div className="bg-slate-700 text-white px-2 py-0.5 text-[11px] font-semibold tracking-wide flex items-center justify-between">
        <span>PENDING INCIDENTS</span>
        <div className="flex items-center gap-1 text-[10px] font-normal">
          <span>Quick Filter</span>
          <input className="h-4 w-32 border border-slate-400 px-1 text-black" />
        </div>
      </div>
      <div className="px-2 py-0.5 text-[11px] font-mono bg-white border-b border-slate-300 flex items-center gap-2">
        <AlertTriangle size={12} className="text-yellow-600" />
        <span>1 Notification</span>
        <span className="ml-2">Showing 1 of 47 Incidents.</span>
        <span className="ml-auto bg-yellow-300 border border-slate-500 px-2">540</span>
      </div>

      <div className="overflow-auto">
        <table className="w-full text-[10.5px] font-mono border-collapse">
          <thead>
            <tr className="bg-slate-200">
              {['','ID','Se','Dt','Sort','PU Address','Problem Nature','City/Mun','Response Plan','Elapsed','Premise','Response','Master Inc #','Warn','Major Inter'].map(h => (
                <th key={h} className="border border-slate-400 px-1 py-0.5 text-left font-semibold whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pending.map((p) => {
              const c = PRIORITY_COLORS[p.priority] || PRIORITY_COLORS.GREEN;
              return (
              <tr
                key={p.id}
                onDoubleClick={() => onOpenIncident?.({ ...p, puAddress: p.puAddress, unitsAssigned: '', prim: '', sector: p.se })}
                className="cursor-pointer hover:brightness-95"
                style={{ backgroundColor: c.bg, color: c.text }}
              >
                <td className="border border-slate-400 px-1"></td>
                <td className="border border-slate-400 px-1 font-semibold">{p.id}</td>
                <td className="border border-slate-400 px-1">{p.se}</td>
                <td className="border border-slate-400 px-1">{p.dt}</td>
                <td className="border border-slate-400 px-1">{p.sort}</td>
                <td className="border border-slate-400 px-1">{p.puAddress}</td>
                <td className="border border-slate-400 px-1">{p.problemNature}</td>
                <td className="border border-slate-400 px-1">{p.cityMun}</td>
                <td className="border border-slate-400 px-1">{p.responsePlan}</td>
                <td className="border border-slate-400 px-1">{p.elapsed}</td>
                <td className="border border-slate-400 px-1">{p.premise}</td>
                <td className="border border-slate-400 px-1">{p.response}</td>
                <td className="border border-slate-400 px-1">{p.masterInc}</td>
                <td className="border border-slate-400 px-1">{p.warn}</td>
                <td className="border border-slate-400 px-1">{p.majorInter}</td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Low Acuity subsection */}
      <div className="bg-slate-700 text-white px-2 py-0.5 text-[11px] font-semibold tracking-wide flex items-center gap-4 mt-1">
        <span className="underline">PENDING INCIDENTS</span>
      </div>
      <div className="bg-slate-500 text-white px-2 py-0.5 text-[11px] font-semibold">LOW ACUITY</div>
      <div className="overflow-auto">
        <table className="w-full text-[10.5px] font-mono border-collapse">
          <thead>
            <tr className="bg-slate-200">
              {['','ID','Se','Dt','PU Address','Response Plan','Elapsed','Problem Nature','Premise','Access C','City/Mu','Master Inc #','Late','AAN/G2C','Inc'].map(h => (
                <th key={h} className="border border-slate-400 px-1 py-0.5 text-left font-semibold whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lowAcuity.map((p) => (
              <tr key={p.id} className="bg-green-300">
                <td className="border border-slate-400 px-1"></td>
                <td className="border border-slate-400 px-1 font-semibold">{p.id}</td>
                <td className="border border-slate-400 px-1">{p.se}</td>
                <td className="border border-slate-400 px-1">{p.dt}</td>
                <td className="border border-slate-400 px-1">{p.puAddress}</td>
                <td className="border border-slate-400 px-1">{p.responsePlan}</td>
                <td className="border border-slate-400 px-1">{p.elapsed}</td>
                <td className="border border-slate-400 px-1">{p.problemNature}</td>
                <td className="border border-slate-400 px-1">{p.premise}</td>
                <td className="border border-slate-400 px-1">{p.accessCode}</td>
                <td className="border border-slate-400 px-1">{p.cityMun}</td>
                <td className="border border-slate-400 px-1">{p.masterInc}</td>
                <td className="border border-slate-400 px-1">{p.late}</td>
                <td className="border border-slate-400 px-1">{p.aanG2C}</td>
                <td className="border border-slate-400 px-1">{p.inc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
