import { useCallback, useEffect, useRef, useState } from 'react';

const WS_BASE = `${process.env.REACT_APP_BACKEND_URL.replace(/^http/, 'ws')}/api/ws/deployment`;

const toClientClock = (crews, serverNow) => {
  const offset = Date.now() - serverNow;
  return crews.map((c) => (c.to ? { ...c, startedAt: c.startedAt + offset } : c));
};

export default function useDeploymentSync(region) {
  const [crews, setCrews] = useState([]);
  const [calls, setCalls] = useState([]);
  const [users, setUsers] = useState(0);
  const [connected, setConnected] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [exercise, setExercise] = useState({ active: false });
  const wsRef = useRef(null);

  useEffect(() => {
    let closed = false;
    let retry;
    const connect = () => {
      const ws = new WebSocket(`${WS_BASE}/${region}`);
      wsRef.current = ws;
      ws.onopen = () => setConnected(true);
      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type === 'state') {
          setCrews(toClientClock(msg.crews, msg.serverNow));
          setCalls(msg.calls || []);
          setUsers(msg.users);
          setExercise({ ...(msg.exercise || { active: false }), receivedAt: Date.now() });
        } else if (msg.type === 'result') {
          setLastResult({ cmd: msg.cmd, ok: msg.ok, message: msg.message });
        }
      };
      ws.onclose = () => {
        setConnected(false);
        if (!closed) retry = setTimeout(connect, 2000);
      };
    };
    connect();
    return () => { closed = true; clearTimeout(retry); wsRef.current?.close(); };
  }, [region]);

  const send = useCallback((payload) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    } else {
      setLastResult({ cmd: payload.cmd || payload.label, ok: false, message: 'Not connected to the live map \u2013 retrying\u2026' });
    }
  }, []);

  return { crews, calls, users, connected, lastResult, send, exercise };
}
