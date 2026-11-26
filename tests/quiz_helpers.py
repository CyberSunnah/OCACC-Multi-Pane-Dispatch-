# Helper JS snippets for Roads quiz playwright tests (read state via React fiber, locate road paths)
GETQ = """() => {
  const el = document.querySelector('[data-testid=quiz-stats]');
  if (!el) return null;
  const k = Object.keys(el).find(k => k.startsWith('__reactFiber'));
  let f = el[k];
  while (f && !(f.memoizedProps && f.memoizedProps.q)) f = f.return;
  const q = f.memoizedProps.q;
  return {status:q.status, lives:q.lives, score:q.score, streak:q.streak, level:q.level, best:q.best,
    type:q.question && q.question.type, road:q.question && q.question.road.name, id:q.question && q.question.road.id,
    aliases:q.question && q.question.road.aliases, reveal:!!q.reveal};
}"""

ROADPT = """async (id) => {
  if (!window.__roads) window.__roads = await (await fetch('/assets/ottawa-roads.geojson')).json();
  const idx = window.__roads.features.findIndex(f => f.properties.id === id);
  const paths = [...document.querySelectorAll('.leaflet-overlay-pane path')].filter(p => p.getAttribute('stroke') === '#475569');
  const p = paths[idx];
  if (!p) return null;
  const L = p.getTotalLength(); const m = p.getScreenCTM();
  const card = document.querySelector('[data-testid=quiz-question]')?.getBoundingClientRect();
  const stats = document.querySelector('[data-testid=quiz-stats]')?.getBoundingClientRect();
  const inside = (r, x, y) => r && x >= r.left - 10 && x <= r.right + 10 && y >= r.top - 10 && y <= r.bottom + 10;
  for (let i = 1; i < 60; i++) {
    const pt = p.getPointAtLength(L * i / 60);
    const x = pt.x * m.a + pt.y * m.c + m.e, y = pt.x * m.b + pt.y * m.d + m.f;
    if (x < 80 || y < 80 || x > window.innerWidth - 20 || y > window.innerHeight - 40) continue;
    if (inside(card, x, y) || inside(stats, x, y)) continue;
    const el = document.elementFromPoint(x, y);
    if (el && el.closest('.leaflet-container') && !el.closest('.leaflet-control-container')) return {x, y, n: paths.length};
  }
  return null;
}"""
