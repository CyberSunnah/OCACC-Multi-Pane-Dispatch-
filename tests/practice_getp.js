() => {
  const root = document.getElementById('root');
  const k = Object.keys(root).find(k => k.startsWith('__reactContainer'));
  const stack = [root[k].stateNode.current]; let p = null;
  while (stack.length) { const f = stack.pop(); if (f.memoizedProps && f.memoizedProps.p && f.memoizedProps.p.command) { p = f.memoizedProps.p; break; } if (f.sibling) stack.push(f.sibling); if (f.child) stack.push(f.child); }
  if (!p) return null;
  return {mode: p.mode, round: p.round, filled: p.filled, placed: p.placed, sector: p.sector, wrong: p.wrong, total: p.total, misses: p.misses};
}
