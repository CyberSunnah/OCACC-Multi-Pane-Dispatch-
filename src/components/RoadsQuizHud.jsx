import React from 'react';
import { Heart, Flame, Trophy, Star } from 'lucide-react';

const TYPE_TEXT = {
  name: 'Name the highlighted road',
  find: 'Find this road \u2013 click it on the map',
  clue: 'Which road is this? Click it or type its name',
};

export const QuizStats = ({ q }) => (
  <div className="absolute bottom-6 right-3 z-[1000] bg-[#0b1630]/95 text-white rounded-xl shadow-xl px-4 py-3 w-56 font-mono" data-testid="quiz-stats">
    <div className="flex items-center justify-between">
      <span className="text-xs uppercase tracking-widest text-slate-300">Level</span>
      <span className="flex gap-0.5" data-testid="quiz-level">
        {Array.from({ length: 5 }, (_, i) => <Star key={i} size={14} className={i < q.level ? 'fill-amber-400 text-amber-400' : 'text-slate-600'} />)}
      </span>
    </div>
    <p className="text-3xl font-bold mt-1" data-testid="quiz-score">{q.score}</p>
    <div className="flex items-center justify-between mt-1 text-sm">
      <span className="flex gap-1" data-testid="quiz-lives">
        {Array.from({ length: q.maxLives }, (_, i) => <Heart key={i} size={16} className={i < q.lives ? 'fill-red-500 text-red-500' : 'text-slate-600'} />)}
      </span>
      <span className={`flex items-center gap-1 ${q.streak >= 3 ? 'text-orange-400' : 'text-slate-300'}`} data-testid="quiz-streak">
        <Flame size={16} className={q.streak >= 3 ? 'animate-pulse' : ''} /> {q.streak}
      </span>
    </div>
    <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1" data-testid="quiz-best"><Trophy size={12} /> Best: {q.best}</p>
  </div>
);

export const QuestionCard = ({ q }) => {
  if (!q.question) return null;
  const { road, type } = q.question;
  const r = q.reveal;
  return (
    <div key={q.question.n} className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000] quiz-pop" data-testid="quiz-question">
      <div className={`rounded-2xl shadow-2xl px-6 py-4 min-w-[420px] max-w-[640px] text-center border-4 transition-colors duration-200 ${r ? (r.ok ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500') : 'bg-white border-[#0b1630]'}`}>
        <p className="text-xs uppercase tracking-[0.25em] text-slate-500 font-semibold" data-testid="quiz-question-type">{TYPE_TEXT[type]}</p>
        {type === 'find' && <p className="text-3xl font-bold text-[#0b1630] mt-1" data-testid="quiz-question-road">{road.name}</p>}
        {type === 'clue' && <p className="text-lg font-semibold text-[#0b1630] mt-1" data-testid="quiz-question-clue">{road.clue}</p>}
        {type === 'name' && <p className="text-sm text-slate-600 mt-1">Type the name in the powerline (no street type needed)</p>}
        {r && (
          <p className={`mt-2 text-lg font-bold ${r.ok ? 'text-green-700' : 'text-red-700'}`} data-testid="quiz-feedback">
            {r.ok ? `Correct! +${r.gained}` : `Not quite \u2013 it's ${road.name}`}
            {r.levelUp && <span className="ml-2 inline-block px-2 py-0.5 rounded-full bg-amber-400 text-[#0b1630] text-sm quiz-pop" data-testid="quiz-level-up">LEVEL UP!</span>}
          </p>
        )}
      </div>
    </div>
  );
};

export const StartCard = ({ q, title, subtitle }) => (
  <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-[#0b1630]/40 backdrop-blur-[2px]" data-testid="quiz-start-card">
    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md text-center quiz-pop">
      <p className="text-xs uppercase tracking-[0.25em] text-slate-500 font-semibold">{subtitle}</p>
      <h2 className="text-4xl font-bold text-[#0b1630] mt-1">{q.status === 'over' ? 'Game Over' : title}</h2>
      {q.status === 'over' ? (
        <p className="mt-3 text-slate-700" data-testid="quiz-final-score">Score <b>{q.score}</b> &middot; Level <b>{q.level}</b> &middot; Best <b>{q.best}</b></p>
      ) : (
        <p className="mt-3 text-sm text-slate-600">Name highlighted roads, find roads on the map, and solve landmark clues. You have 3 lives &ndash; every 5 correct answers takes you up a level.</p>
      )}
      <button onClick={q.start} data-testid="quiz-start-btn" className="mt-6 px-8 py-3 rounded-full bg-[#0b1630] text-white font-bold transition-transform duration-200 hover:scale-105 active:scale-95">
        {q.status === 'over' ? 'Play again' : 'Start quiz'}
      </button>
    </div>
  </div>
);
