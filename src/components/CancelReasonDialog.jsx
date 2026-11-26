import React from 'react';
import { Dialog, DialogContent } from './ui/dialog';
import { X, ArrowRight } from 'lucide-react';

const REASONS = [
  { code: 'CC',  label: 'Call Complete' },
  { code: 'CCX', label: 'Call Cancelled' },
  { code: 'CX',  label: 'Crew Cancelled' },
  { code: 'RA',  label: 'Reassignment' },
];

export default function CancelReasonDialog({ open, onClose, onSelect, unit, fromInc, toInc }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose?.()}>
      <DialogContent className="max-w-md p-0 gap-0 bg-slate-200 border border-slate-500 shadow-xl">
        <div className="flex items-center justify-between bg-gradient-to-b from-slate-300 to-slate-400 border-b border-slate-500 px-2 py-0.5 text-[11px]">
          <span className="font-semibold text-slate-800">Cancellation Reason Required</span>
          <button onClick={onClose} className="p-0.5 hover:bg-red-500 hover:text-white rounded">
            <X size={12} />
          </button>
        </div>
        <div className="p-4 text-[12px] font-mono text-slate-800">
          <p className="mb-3">
            Unit <b>{unit}</b> is currently on incident{' '}
            <b className="text-red-700">#{fromInc}</b>{' '}
            <ArrowRight size={12} className="inline-block mx-1" />{' '}
            reassigning to <b className="text-blue-700">#{toInc}</b>.
          </p>
          <p className="mb-3 text-[11px] text-slate-600">
            Select the reason for clearing from the previous call:
          </p>
          <div className="grid grid-cols-2 gap-2">
            {REASONS.map((r) => (
              <button
                key={r.code}
                onClick={() => onSelect?.(r.code)}
                className="flex flex-col items-start border border-slate-500 bg-white hover:bg-blue-100 focus:bg-blue-100 focus:ring-2 focus:ring-blue-500 outline-none px-2 py-2 text-left"
              >
                <span className="font-bold text-[13px] text-blue-800">{r.code}</span>
                <span className="text-[11px] text-slate-700">{r.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-400 bg-slate-100 px-2 py-1">
          <button
            onClick={onClose}
            className="h-6 px-3 border border-slate-500 bg-slate-300 hover:bg-slate-400 text-[11px]"
          >
            Cancel
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
