
import React from 'react';
import { Team } from '../types';

interface ScoreBoardProps {
  teams: Team[];
  currentTeamIndex: number;
}

const ScoreBoard: React.FC<ScoreBoardProps> = ({ teams, currentTeamIndex }) => {
  return (
    <div className="flex flex-wrap justify-center gap-4 mb-8">
      {teams.map((team, idx) => (
        <div
          key={team.id}
          className={`
            px-8 py-4 rounded-3xl shadow-md transition-all duration-500
            ${idx === currentTeamIndex ? 'scale-110 ring-4 ring-yellow-400' : 'opacity-70 scale-90'}
            ${team.color} text-white font-game
          `}
        >
          <div className="text-sm uppercase tracking-wider">{team.name}</div>
          <div className="text-4xl">{team.score}</div>
        </div>
      ))}
    </div>
  );
};

export default ScoreBoard;
