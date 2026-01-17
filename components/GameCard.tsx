
import React from 'react';

interface GameCardProps {
  index: number;
  isRevealed: boolean;
  difficulty: number;
  onClick: () => void;
}

const GameCard: React.FC<GameCardProps> = ({ index, isRevealed, difficulty, onClick }) => {
  const isPremium = difficulty > 1;

  return (
    <button
      disabled={isRevealed}
      onClick={onClick}
      className={`
        aspect-square rounded-2xl shadow-lg transform transition-all duration-300 relative overflow-hidden
        ${isRevealed 
          ? 'bg-gray-300 cursor-default opacity-50 scale-95' 
          : isPremium 
            ? 'bg-gradient-to-br from-yellow-400 to-amber-600 hover:scale-105 hover:shadow-2xl cursor-pointer ring-4 ring-yellow-200 animate-pulse-subtle'
            : 'bg-white hover:scale-105 hover:shadow-2xl cursor-pointer ring-4 ring-purple-200'}
        flex items-center justify-center text-4xl font-game
        ${isRevealed ? 'text-gray-500' : isPremium ? 'text-white' : 'text-purple-600'}
      `}
    >
      {isPremium && !isRevealed && (
        <div className="absolute top-1 right-2 text-xs font-bold uppercase tracking-widest text-yellow-100 opacity-80">
          Premium
        </div>
      )}
      {isRevealed ? '✓' : index + 1}
      {!isRevealed && isPremium && (
         <div className="absolute inset-0 bg-white/10 pointer-events-none mix-blend-overlay"></div>
      )}
    </button>
  );
};

export default GameCard;
