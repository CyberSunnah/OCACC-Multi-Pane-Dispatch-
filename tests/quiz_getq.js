() => {
  const root = document.getElementById('root');
  const k = Object.keys(root).find(k => k.startsWith('__reactContainer'));
  let cur = root[k].stateNode.current;
  const stack = [cur]; let q = null;
  while (stack.length) { const f = stack.pop(); if (f.memoizedProps && f.memoizedProps.q && f.memoizedProps.q.start) { q = f.memoizedProps.q; break; } if (f.sibling) stack.push(f.sibling); if (f.child) stack.push(f.child); }
  if (!q) return null;
  return {status:q.status, lives:q.lives, score:q.score, streak:q.streak, level:q.level, best:q.best, type:q.question && q.question.type, road:q.question && q.question.road.name, id:q.question && q.question.road.id, aliases:q.question && q.question.road.aliases, reveal:!!q.reveal};
}
