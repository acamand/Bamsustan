
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { generateGameWords } from './services/geminiService';
import { WordType, GameWord, Team, CATEGORY_COLORS, CATEGORY_LABELS, getPointsByDifficulty } from './types';
import GameCard from './components/GameCard';
import ScoreBoard from './components/ScoreBoard';

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [gameState, setGameState] = useState<'setup' | 'playing' | 'gameOver'>('setup');
  const [words, setWords] = useState<GameWord[]>([]);
  const [teams, setTeams] = useState<Team[]>([
    { id: 1, name: 'Equipo 1', score: 0, color: 'bg-indigo-600', hasEarnedBreak: false },
    { id: 2, name: 'Equipo 2', score: 0, color: 'bg-teal-600', hasEarnedBreak: false },
  ]);
  const [currentTeamIdx, setCurrentTeamIdx] = useState(0);
  const [revealedIds, setRevealedIds] = useState<Set<number>>(new Set());
  const [activeCardIdx, setActiveCardIdx] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [rewardTeam, setRewardTeam] = useState<Team | null>(null);

  // Audio references
  const audioSuccess = useRef<HTMLAudioElement | null>(null);
  const audioError = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize sounds
    // Success: Cheering crowd
    audioSuccess.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3');
    // Error: Sharp 'Wrong Answer' buzzer
    audioError.current = new Audio('https://assets.mixkit.co/active_storage/sfx/512/512-preview.mp3');
  }, []);

  const playSound = (type: 'success' | 'error') => {
    const audio = type === 'success' ? audioSuccess.current : audioError.current;
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(e => console.log('Audio play failed:', e));
    }
  };

  const initGame = async () => {
    setLoading(true);
    const newWords = await generateGameWords(16);
    setWords(newWords);
    setRevealedIds(new Set());
    setGameState('playing');
    setLoading(false);
  };

  const handleCardClick = (idx: number) => {
    if (revealedIds.has(idx)) return;
    setActiveCardIdx(idx);
    setShowAnswer(false);
  };

  const handleAnswerResult = (correct: boolean) => {
    if (activeCardIdx === null) return;

    if (correct) {
      playSound('success');
      const pts = getPointsByDifficulty(words[activeCardIdx].difficulty, activeCardIdx);
      
      setTeams(prev => {
        const next = [...prev];
        const team = next[currentTeamIdx];
        team.score += pts;

        if (team.score >= 50 && !team.hasEarnedBreak) {
          team.hasEarnedBreak = true;
          setRewardTeam({ ...team });
        }
        return next;
      });
    } else {
      playSound('error');
    }

    setRevealedIds(prev => new Set(prev).add(activeCardIdx!));
    setActiveCardIdx(null);
    setCurrentTeamIdx((currentTeamIdx + 1) % teams.length);

    if (revealedIds.size + 1 === words.length) {
      setGameState('gameOver');
    }
  };

  const closeActiveCard = () => {
    setActiveCardIdx(null);
    setShowAnswer(false);
  };

  const resetGame = () => {
    setTeams(prev => prev.map(t => ({ ...t, score: 0, hasEarnedBreak: false })));
    setGameState('setup');
    setRewardTeam(null);
  };

  if (gameState === 'setup') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-purple-50">
        <h1 className="text-6xl font-game text-purple-700 mb-4 drop-shadow-lg text-center">
          Grammar Dash!
        </h1>
        <p className="text-xl text-purple-600 mb-12 text-center max-w-md">
          ¡Nivel Experto! <br/>
          Distingue entre sustantivos, verbos, adjetivos y <span className="text-fuchsia-600 font-bold">artículos</span>.
        </p>
        
        <div className="bg-white p-8 rounded-3xl shadow-xl flex flex-col items-center gap-6">
          <h2 className="text-2xl font-bold text-gray-700">Desafío Avanzado</h2>
          <div className="flex flex-col gap-2 text-gray-600 italic">
            <p>⭐ Dificultad 2: 30 o 40 puntos</p>
            <p>🌟 Dificultad 3: 50 puntos (¡Palabras difíciles!)</p>
            <p className="text-indigo-600 font-bold">🎁 ¡Al llegar a 50 puntos: Recreo de 30 min!</p>
          </div>
          <button
            onClick={initGame}
            className="px-12 py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-game text-2xl transition-all hover:scale-105 active:scale-95 shadow-lg"
          >
            ¡EMPEZAR DESAFÍO!
          </button>
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-8">
            <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                <span className="font-bold text-blue-600">Sustantivos</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-red-500"></div>
                <span className="font-bold text-red-600">Verbos</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-green-500"></div>
                <span className="font-bold text-green-600">Adjetivos</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-fuchsia-500"></div>
                <span className="font-bold text-fuchsia-600">Artículos</span>
            </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-t-4 border-b-4 border-purple-500"></div>
        <p className="ml-4 font-game text-2xl text-purple-600">Generando desafíos complejos...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 bg-purple-50 flex flex-col items-center">
      <header className="w-full flex justify-between items-center mb-8 px-4">
          <button 
            onClick={resetGame}
            className="bg-white px-4 py-2 rounded-xl shadow hover:bg-gray-100 transition font-bold text-gray-600"
          >
            ← Salir
          </button>
          <h2 className="text-3xl font-game text-purple-700 hidden sm:block">Grammar Dash</h2>
          <div className="font-bold text-purple-600">
            {revealedIds.size} / {words.length} tarjetas
          </div>
      </header>

      <ScoreBoard teams={teams} currentTeamIndex={currentTeamIdx} />

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 w-full max-w-4xl">
        {words.map((word, idx) => (
          <GameCard
            key={idx}
            index={idx}
            difficulty={word.difficulty}
            isRevealed={revealedIds.has(idx)}
            onClick={() => handleCardClick(idx)}
          />
        ))}
      </div>

      {/* Answer Modal */}
      {activeCardIdx !== null && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl w-full max-w-xl p-8 text-center shadow-2xl animate-in zoom-in duration-300 relative">
            <button 
              onClick={closeActiveCard}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 transition"
              aria-label="Cerrar"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex justify-between items-center mb-4 pr-10">
               <h3 className="text-xl font-bold text-gray-400 uppercase tracking-widest">
                  Turno de {teams[currentTeamIdx].name}
               </h3>
               <div className={`px-4 py-1 rounded-full text-white font-bold ${words[activeCardIdx].difficulty > 1 ? 'bg-amber-500' : 'bg-purple-400'}`}>
                 {getPointsByDifficulty(words[activeCardIdx].difficulty, activeCardIdx)} pts
               </div>
            </div>
            
            <div className="mb-10">
              <span className="text-2xl text-gray-500 block mb-2">Clasifica esta palabra:</span>
              <div className="text-5xl md:text-6xl lg:text-7xl font-game text-purple-700 py-10 px-4 bg-purple-50 rounded-3xl border-4 border-purple-100 min-h-[160px] flex items-center justify-center break-all">
                {words[activeCardIdx].text}
              </div>
            </div>

            {!showAnswer ? (
              <button
                onClick={() => setShowAnswer(true)}
                className={`w-full py-6 text-white rounded-2xl font-game text-3xl shadow-xl transition-all ${words[activeCardIdx].difficulty > 1 ? 'bg-amber-500 hover:bg-amber-600' : 'bg-purple-600 hover:bg-purple-700'}`}
              >
                VER RESPUESTA
              </button>
            ) : (
              <div className="space-y-6 animate-in fade-in duration-500">
                <div className={`
                    text-4xl font-game p-6 rounded-2xl text-white shadow-inner
                    ${CATEGORY_COLORS[words[activeCardIdx].type]}
                `}>
                  {CATEGORY_LABELS[words[activeCardIdx].type]}
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => handleAnswerResult(false)}
                    className="flex-1 py-4 bg-gray-200 hover:bg-red-100 text-gray-600 rounded-2xl font-bold text-xl transition-colors"
                  >
                    Oops... (0 pts)
                  </button>
                  <button
                    onClick={() => handleAnswerResult(true)}
                    className="flex-1 py-4 bg-green-500 hover:bg-green-600 text-white rounded-2xl font-bold text-xl shadow-lg transition-all"
                  >
                    ¡Correcto! (+{getPointsByDifficulty(words[activeCardIdx].difficulty, activeCardIdx)})
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Break Reward Modal */}
      {rewardTeam && (
        <div className="fixed inset-0 bg-indigo-900/90 flex items-center justify-center p-4 z-[110] animate-in zoom-in duration-500">
          <div className="bg-white rounded-3xl w-full max-w-lg p-12 text-center shadow-2xl relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-t from-yellow-500/10 to-transparent pointer-events-none"></div>
             <div className="text-8xl mb-6">🎁</div>
             <h2 className="text-4xl font-game text-indigo-700 mb-4 uppercase">¡RECOMPENSA LOGRADA!</h2>
             <p className="text-2xl text-gray-700 mb-2">El <span className="font-bold text-indigo-600">{rewardTeam.name}</span> ha alcanzado los 50 puntos.</p>
             <div className="bg-yellow-100 p-6 rounded-2xl border-2 border-yellow-400 my-8">
                <p className="text-3xl font-game text-amber-700">¡RECREO DE 30 MINUTOS!</p>
             </div>
             <button
                onClick={() => setRewardTeam(null)}
                className="px-10 py-3 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 transition shadow-lg"
             >
                ¡GENIAL! CONTINUAR
             </button>
          </div>
        </div>
      )}

      {gameState === 'gameOver' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-3xl w-full max-w-lg p-12 text-center shadow-2xl">
            <h2 className="text-5xl font-game text-purple-700 mb-8">¡Fin del Juego!</h2>
            
            <div className="space-y-4 mb-12">
                {teams.slice().sort((a,b) => b.score - a.score).map((team, i) => (
                    <div key={team.id} className={`flex justify-between items-center p-4 rounded-2xl ${i === 0 ? 'bg-yellow-100 ring-2 ring-yellow-400' : 'bg-gray-100'}`}>
                        <div className="flex flex-col items-start">
                           <span className="text-2xl font-bold">{i === 0 ? '🏆' : ''} {team.name}</span>
                           {team.hasEarnedBreak && <span className="text-xs text-amber-600 font-bold">GANADOR DE RECREO 🎁</span>}
                        </div>
                        <span className="text-3xl font-game text-purple-600">{team.score}</span>
                    </div>
                ))}
            </div>

            <button
              onClick={resetGame}
              className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-game text-2xl"
            >
              JUGAR DE NUEVO
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
