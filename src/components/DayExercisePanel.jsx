import React, { useEffect, useState } from 'react';
import { Pause, Play, Square } from 'lucide-react';

const FEEDBACK = {
  ok: 'bg-green-50 border-green-600 text-green-900',
  better: 'bg-amber-50 border-amber-500 text-amber-900',
  bad: 'bg-red-50 border-red-600 text-red-800',
  info: 'bg-slate-50 border-slate-400 text-slate-800',
};

export const exerciseClockMs = (ex, now) => {
  const min = ex.clockMin + (ex.paused ? 0 : (now - ex.receivedAt) / 60000);
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime() + min * 60000;
};

const fmtClock = (ms) => new Date(ms).toTimeString().slice(0, 5);

export default function DayExercisePanel({ ex, onAction }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="absolute bottom-4 left-4 z-[1000] w-[420px] bg-white/95 backdrop-blur border border-slate-300 rounded-xl shadow-lg px-4 py-3 font-mono" data-testid="day-exercise-panel">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold">{ex.period || 'Day'} exercise {ex.paused && <span className="text-red-700">&middot; paused</span>}</p>
        <span className="text-sm font-bold text-[#0b1630]" data-testid="day-exercise-clock">{fmtClock(exerciseClockMs(ex, now))}</span>
      </div>
      <div className="flex gap-2 mt-2 text-xs">
        <span className="px-2 py-1 rounded bg-green-100 border border-green-600" data-testid="day-exercise-correct">Correct: {ex.correct}</span>
        <span className="px-2 py-1 rounded bg-red-100 border border-red-600" data-testid="day-exercise-mistakes">Mistakes: {ex.mistakes}</span>
        <button onClick={() => onAction(ex.paused ? 'resume' : 'pause')} data-testid="day-exercise-pause-btn" className="ml-auto flex items-center gap-1 px-2 py-1 rounded border border-slate-500 bg-white hover:bg-slate-100 transition-colors">
          {ex.paused ? <Play size={12} /> : <Pause size={12} />} {ex.paused ? 'Resume' : 'Pause'}
        </button>
        <button onClick={() => onAction('stop')} data-testid="day-exercise-stop-btn" className="flex items-center gap-1 px-2 py-1 rounded border border-red-600 bg-red-50 text-red-700 hover:bg-red-100 transition-colors">
          <Square size={12} /> End
        </button>
      </div>
      {ex.feedback && (
        <p className={`mt-2 text-xs border-l-4 px-2 py-1.5 rounded-r ${FEEDBACK[ex.feedback.kind] || FEEDBACK.info}`} data-testid="day-exercise-feedback">{ex.feedback.text}</p>
      )}
      {ex.flash?.length > 0 && (
        <p className="mt-1 text-xs font-bold text-red-700" data-testid="day-exercise-flash">Not compliant: {ex.flash.join(', ')}</p>
      )}
      {ex.windowLeft != null && (
        <p className="mt-1 text-xs font-semibold text-[#0b1630]" data-testid="day-exercise-window">
          Assessment in {Math.max(0, Math.ceil(ex.windowLeft - (ex.paused ? 0 : (now - ex.receivedAt) / 1000)))} s &middot; moves {ex.movesUsed}/3
        </p>
      )}
    </div>
  );
}
