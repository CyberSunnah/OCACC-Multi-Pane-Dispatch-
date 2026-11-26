import { useCallback, useState } from 'react';
import { ALPHA_STATIONS } from '../mock/stations';
import { PRIORITY_POSTS, PRIORITY_CODES } from '../mock/priorityPosts';
import { makeCrew, driveTo } from '../utils/practice';

const UNIT = '4172';
const HOME = 'OTHQ';
const BY_CODE = Object.fromEntries(ALPHA_STATIONS.map((s) => [s.code, s]));

const homeCrew = () => makeCrew(UNIT, 'ATU', HOME, BY_CODE[HOME].pos, '1900');
const drive = (crew, code) => driveTo(crew, code, BY_CODE[code].pos);

const openSectors = (placed) => [...new Set(PRIORITY_POSTS.filter((p) => !placed.includes(p.code)).map((p) => p.sector))];
const pickSector = (placed, avoid) => {
  const open = openSectors(placed);
  const pool = open.length > 1 ? open.filter((s) => s !== avoid) : open;
  return pool[Math.floor(Math.random() * pool.length)];
};
export const expectedPost = (sector, placed) => PRIORITY_POSTS.find((p) => p.sector === sector && !placed.includes(p.code))?.code;

export default function useBasesPractice() {
  const [mode, setMode] = useState('browse');
  const [crew, setCrew] = useState(homeCrew);
  const [placed, setPlaced] = useState([]);
  const [sector, setSector] = useState(null);
  const [wrong, setWrong] = useState(null);
  const [misses, setMisses] = useState(0);
  const [roundMisses, setRoundMisses] = useState(0);
  const [lastResult, setLastResult] = useState(null);

  const start = useCallback((m) => {
    setMode(m);
    setCrew(homeCrew());
    setPlaced([]);
    setWrong(null);
    setMisses(0);
    setRoundMisses(0);
    setSector(m === 'sector' ? pickSector([], null) : null);
    setLastResult({ cmd: m === 'post' ? 'Post Practice' : 'Sector Practice', ok: true, message: m === 'post'
      ? `${UNIT} BSE at ${HOME}. ENP ${UNIT} to each priority post to reveal it.`
      : `${UNIT} BSE at ${HOME}. ENP ${UNIT} to the highest open priority post in the flashing sector.` });
  }, []);

  const postCommand = (code) => {
    if (!PRIORITY_CODES.has(code)) return { ok: false, message: `${code} is not on the Ottawa priority post list \u2013 try again` };
    setCrew((c) => drive(c, code));
    if (placed.includes(code)) return { ok: true, message: `${UNIT} ENP \u2192 ${code} (already found)` };
    const next = [...placed, code];
    setPlaced(next);
    const done = next.length === PRIORITY_CODES.size;
    return { ok: true, message: done ? `All ${next.length} priority posts found \u2013 Post Practice complete!` : `${UNIT} ENP \u2192 ${code} \u2013 ${next.length}/${PRIORITY_CODES.size} found` };
  };

  const sectorCommand = (code) => {
    const answer = expectedPost(sector, placed);
    if (code !== answer) {
      const tries = roundMisses + 1;
      setRoundMisses(tries);
      setMisses((m) => m + 1);
      if (tries < 2) return { ok: false, message: `${code} is not the right post for ${sector} \u2013 try again` };
      setWrong({ code: answer, at: Date.now() });
      return { ok: false, message: `${code} is not the right post for ${sector} \u2013 the correct post is flashing red, try again` };
    }
    setWrong(null);
    setRoundMisses(0);
    setCrew((c) => drive(c, code));
    let next = [...placed, code];
    let note = '';
    if (next.length === PRIORITY_CODES.size) {
      next = [];
      note = ' All posts placed \u2013 starting a new round.';
    }
    setPlaced(next);
    const nextSector = pickSector(next, sector);
    setSector(nextSector);
    return { ok: true, message: `Correct! ${UNIT} ENP \u2192 ${code}. Next sector: ${nextSector}.${note}` };
  };

  const command = useCallback((raw) => {
    const parts = raw.toUpperCase().replace(/,/g, ' ').trim().split(/\s+/);
    let r;
    if (mode === 'browse') r = { ok: false, message: 'Choose Post Practice or Sector Practice to start' };
    else if (parts[0] !== 'ENP' || parts[1] !== UNIT || !parts[2]) r = { ok: false, message: `Use ENP ${UNIT} <post> (e.g. ENP ${UNIT} OTCAT)` };
    else if (!BY_CODE[parts[2]]) r = { ok: false, message: `Unknown post "${parts[2]}" \u2013 try again` };
    else r = mode === 'post' ? postCommand(parts[2]) : sectorCommand(parts[2]);
    setLastResult({ cmd: raw, ...r });
  }, [mode, placed, sector, roundMisses]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    mode, placed, sector, wrong, misses, lastResult, start, command, total: PRIORITY_CODES.size,
    crews: [crew],
    visibleCodes: mode === 'browse' ? null : [HOME, ...placed],
    flashSectors: mode === 'sector' ? [sector] : [],
  };
}
