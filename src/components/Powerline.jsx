import React, { useState, useRef, useEffect } from 'react';

export default function Powerline({ label, onCommand, history, isPrimary, placeholder }) {
  const [value, setValue] = useState('');
  const [historyIdx, setHistoryIdx] = useState(-1);
  const inputRef = useRef(null);

  // Global F12 focuses first (primary) powerline
  useEffect(() => {
    if (!isPrimary) return;
    const handler = (e) => {
      if (e.key === 'F12') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isPrimary]);

  const handleKey = (e) => {
    if (e.key === 'Enter') {
      if (value.trim()) {
        onCommand(value.trim());
        setValue('');
        setHistoryIdx(-1);
      }
    } else if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      const nextIdx = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setValue(history[history.length - 1 - nextIdx] || '');
    } else if (e.key === 'ArrowDown' && history.length) {
      e.preventDefault();
      const nextIdx = Math.max(-1, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setValue(nextIdx === -1 ? '' : (history[history.length - 1 - nextIdx] || ''));
    }
  };

  return (
    <div className="flex-1 flex items-center bg-white border border-slate-400">
      <div className="bg-slate-200 border-r border-slate-400 px-2 py-0.5 text-[11px] font-semibold text-slate-700 whitespace-nowrap">
        {label}
      </div>
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value.toUpperCase())}
        onKeyDown={handleKey}
        placeholder={placeholder || (isPrimary ? "F12 focus | /AS2 | NTF NE DPT COM COS RE CAN OD RSW EMOV OTF FRT ADDC" : "Type command | /AS2 or NTF/NE/DPT/COM/COS/RE/CAN/OD/RSW/EMOV/OTF/FRT/ADDC")}
        className="flex-1 h-6 px-2 text-[11px] font-mono outline-none placeholder:text-slate-400"
      />
    </div>
  );
}
