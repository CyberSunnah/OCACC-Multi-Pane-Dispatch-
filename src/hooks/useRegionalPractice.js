import { useCallback, useEffect, useRef, useState } from 'react';
import { REGIONAL_STATIONS } from '../mock/stations';
import { newRound, REGIONAL_PRIORITY_CODES, KIND_LABEL, SDG_SERVICE } from '../mock/regionalPriority';
import { makeCrew, driveTo } from '../utils/practice';

const UNIT = '4172';
const HOME = SDG_SERVICE;
const BY_CODE = Object.fromEntries(REGIONAL_STATIONS.filter((s) => s.code).map((s) => [s.code, s]));
const PR_SECTORS = ['Sector 1', 'Sector 2', 'Sector 3', 'Sector 4'];
const NEXT_ROUND_MS = 3000;

const roundCrews = (round) => round.units.map((u) => makeCrew(u.unit, u.kind === 'amb' ? 'ATU' : 'PRU', u.station, BY_CODE[u.station].pos));

// Can the remaining units still fill the remaining slots with distinct posts?
const feasible = (round, filled, units) => {
  const i = round.slots.findIndex((s, idx) => !filled[idx]);
  if (i < 0) return true;
  const slot = round.slots[i];
  const taken = new Set(Object.values(filled).map((f) => f.post));
  return units.some((u, ui) => slot.kinds.includes(u.kind) && slot.posts.some((p) => !taken.has(p)
    && feasible(round, { ...filled, [i]: { unit: u.unit, post: p } }, units.filter((_, k) => k !== ui))));
};

const freeUnits = (round, filled) => round.units.filter((u) => !Object.values(filled).some((f) => f.unit === u.unit));

// Index of the slot this unit must fill with this post, or -1.
const matchSlot = (round, filled, unit, post) => {
  const open = round.slots.map((s, i) => i).filter((i) => !filled[i] && round.slots[i].kinds.includes(unit.kind));
  if (round.ordered) return open.length && round.slots[open[0]].posts.includes(post) ? open[0] : -1;
  const taken = new Set(Object.values(filled).map((f) => f.post));
  return open.find((i) => {
    if (!round.slots[i].posts.includes(post) || taken.has(post)) return false;
    const next = { ...filled, [i]: { unit: unit.unit, post } };
    return feasible(round, next, freeUnits(round, next));
  }) ?? -1;
};

const hintPost = (round, filled, unit) => {
  if (round.ordered) {
    const i = round.slots.findIndex((s, idx) => !filled[idx] && s.kinds.includes(unit.kind));
    return i < 0 ? null : round.slots[i].posts[0];
  }
  const posts = [...new Set(round.slots.flatMap((s) => s.posts))];
  return posts.find((p) => matchSlot(round, filled, unit, p) >= 0) ?? null;
};

export default function useRegionalPractice() {
  const [mode, setMode] = useState('browse');
  const [crews, setCrews] = useState([]);
  const [placed, setPlaced] = useState([]);
  const [round, setRound] = useState(null);
  const [filled, setFilled] = useState({});
  const [wrong, setWrong] = useState(null);
  const [tries, setTries] = useState(0);
  const [misses, setMisses] = useState(0);
  const [lastResult, setLastResult] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const beginRound = useCallback((intro = '') => {
    const r = newRound();
    setRound(r);
    setFilled({});
    setCrews(roundCrews(r));
    setPlaced([]);
    setWrong(null);
    setTries(0);
    setLastResult({ cmd: `${r.service} ${r.period} Level ${r.level}`, ok: true, message: `${intro}${r.units.length} unit(s) available \u2013 ENP each unit to its priority post${r.ordered ? ' in order' : ''}.` });
  }, []);

  const start = useCallback((m) => {
    clearTimeout(timer.current);
    setMode(m);
    setMisses(0);
    setWrong(null);
    setTries(0);
    if (m === 'sector') return beginRound();
    setRound(null);
    setPlaced([]);
    setCrews([makeCrew(UNIT, 'ATU', HOME, BY_CODE[HOME].pos)]);
    return setLastResult({ cmd: 'Post Practice', ok: true, message: `${UNIT} BSE at ${HOME}. ENP ${UNIT} to each SDG / PR priority post to reveal it.` });
  }, [beginRound]);

  const postCommand = (unit, code) => {
    if (unit !== UNIT) return { ok: false, message: `Use ENP ${UNIT} <post>` };
    if (!REGIONAL_PRIORITY_CODES.has(code)) return { ok: false, message: `${code} is not on the SDG / PR priority post list \u2013 try again` };
    setCrews((cs) => cs.map((c) => driveTo(c, code, BY_CODE[code].pos)));
    if (placed.includes(code)) return { ok: true, message: `${UNIT} ENP \u2192 ${code} (already found)` };
    const next = [...placed, code];
    setPlaced(next);
    const total = REGIONAL_PRIORITY_CODES.size;
    return { ok: true, message: next.length === total ? `All ${total} priority posts found \u2013 Post Practice complete!` : `${UNIT} ENP \u2192 ${code} \u2013 ${next.length}/${total} found` };
  };

  const sectorCommand = (unitNo, code) => {
    const unit = round.units.find((u) => u.unit === unitNo);
    if (!unit) return { ok: false, message: `${unitNo} is not available this round (units: ${round.units.map((u) => u.unit).join(', ')})` };
    if (Object.values(filled).some((f) => f.unit === unitNo)) return { ok: false, message: `${unitNo} is already posted this round` };
    const i = matchSlot(round, filled, unit, code);
    if (i < 0) {
      const t = tries + 1;
      setTries(t);
      setMisses((m) => m + 1);
      const hint = hintPost(round, filled, unit);
      if (!hint) return { ok: false, message: `No post is needed for ${unit.kind === 'amb' ? 'an' : 'a'} ${KIND_LABEL[unit.kind]} right now \u2013 use another unit` };
      if (t < 2) return { ok: false, message: `${code} is not the right post for ${unitNo} (${KIND_LABEL[unit.kind]}) \u2013 try again` };
      setWrong({ code: hint, at: Date.now() });
      return { ok: false, message: `${code} is not right for ${unitNo} \u2013 the correct post is flashing red, try again` };
    }
    const nextFilled = { ...filled, [i]: { unit: unitNo, post: code } };
    setFilled(nextFilled);
    setTries(0);
    setWrong(null);
    setPlaced((p) => (p.includes(code) ? p : [...p, code]));
    setCrews((cs) => cs.map((c) => (c.unit === unitNo ? driveTo(c, code, BY_CODE[code].pos) : c)));
    if (Object.keys(nextFilled).length === round.slots.length) {
      timer.current = setTimeout(() => beginRound('New round: '), NEXT_ROUND_MS);
      return { ok: true, message: `Correct! ${unitNo} ENP \u2192 ${code}. Round complete \u2013 next round in 3 seconds.` };
    }
    return { ok: true, message: `Correct! ${unitNo} ENP \u2192 ${code}.` };
  };

  const command = useCallback((raw) => {
    const [cmd, unit, code] = raw.toUpperCase().replace(/,/g, ' ').trim().split(/\s+/);
    let r;
    if (mode === 'browse') r = { ok: false, message: 'Choose Post Practice or Sector Practice to start' };
    else if (cmd !== 'ENP' || !unit || !code) r = { ok: false, message: 'Use ENP <unit> <post> (e.g. ENP 4172 SDCOR)' };
    else if (!BY_CODE[code]) r = { ok: false, message: `Unknown post "${code}" \u2013 try again` };
    else r = mode === 'post' ? postCommand(unit, code) : sectorCommand(unit, code);
    setLastResult({ cmd: raw, ...r });
  }, [mode, placed, round, filled, tries]); // eslint-disable-line react-hooks/exhaustive-deps

  const serviceCodes = round ? [...new Set(round.units.map((u) => u.station))] : [];
  return {
    mode, start, command, lastResult, wrong, misses, round, filled, placed, total: REGIONAL_PRIORITY_CODES.size,
    crews: mode === 'browse' ? [] : crews,
    visibleCodes: mode === 'browse' ? null : mode === 'post' ? [HOME, ...placed] : [...serviceCodes, ...placed],
    flashSectors: mode === 'sector' && round ? (round.service === 'SDG' ? ['SDG'] : PR_SECTORS) : [],
  };
}
