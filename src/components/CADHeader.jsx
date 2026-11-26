import React from 'react';
import { Check, X, Bell, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { mockSession } from '../mock/mock';

export default function CADHeader({ notifications = [], onDismiss, title }) {
  return (
    <div className="bg-white border-b border-slate-400">
      {/* Title bar */}
      <div className="bg-gradient-to-b from-slate-200 to-slate-300 border-b border-slate-400 px-2 py-0.5 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-2">
          <Link to="/" data-testid="cad-home-link" className="flex items-center gap-1 px-1.5 border border-slate-400 bg-white hover:bg-slate-100 text-slate-800">
            <Home size={10} /> Home
          </Link>
          <span className="font-semibold text-slate-800" data-testid="cad-title">Inform CAD{title ? ` — ${title}` : ''}</span>
        </div>
        <div className="flex gap-0.5">
          <button className="px-2 hover:bg-slate-400/40">_</button>
          <button className="px-2 hover:bg-slate-400/40">□</button>
          <button className="px-2 hover:bg-red-500 hover:text-white">×</button>
        </div>
      </div>
      {/* Main header */}
      <div className="flex items-center gap-4 px-2 py-1 bg-white">
        <div className="text-[11px] font-mono text-slate-700 whitespace-nowrap">{mockSession.role}</div>

        {/* Notifications area */}
        <div className="flex-1 flex flex-wrap items-center gap-1 min-h-[22px]">
          {notifications.length === 0 ? (
            <span className="text-[10px] text-slate-400 italic font-mono flex items-center gap-1">
              <Bell size={10} /> No active notifications
            </span>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className="flex items-center gap-1 bg-yellow-100 border border-yellow-500 px-1.5 py-0.5 text-[11px] font-mono shadow-sm"
              >
                <Bell size={11} className="text-yellow-700 flex-shrink-0" />
                <span className="font-semibold text-yellow-900">/AS2</span>
                <span className="text-slate-800">{n.message}</span>
                <span className="text-slate-500 text-[9px] ml-1">{n.time}</span>
                <button
                  onClick={() => onDismiss?.(n.id, 'ack')}
                  className="ml-1 hover:bg-green-600 hover:text-white rounded p-0.5 transition-colors"
                  title="Acknowledge"
                >
                  <Check size={12} className="text-green-700" />
                </button>
                <button
                  onClick={() => onDismiss?.(n.id, 'dismiss')}
                  className="hover:bg-red-600 hover:text-white rounded p-0.5 transition-colors"
                  title="Dismiss"
                >
                  <X size={12} className="text-red-700" />
                </button>
              </div>
            ))
          )}
        </div>

        {notifications.length > 0 && (
          <span className="text-[10px] font-mono bg-red-500 text-white px-2 py-0.5 rounded-full font-bold">
            {notifications.length}
          </span>
        )}
      </div>
    </div>
  );
}
