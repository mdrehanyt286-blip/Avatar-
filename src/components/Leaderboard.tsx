/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trophy, HelpCircle } from 'lucide-react';
import { LeaderboardEntry } from '../types';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  currentUserUsername: string;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ entries, currentUserUsername }) => {
  // Sort entries by total won
  const sortedEntries = [...entries].sort((a, b) => b.totalWon - a.totalWon);

  return (
    <div id="leaderboard-card" className="bg-[#111318] border border-white/5 rounded-xl p-4 space-y-4">
      
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-red-600/10 text-red-500 rounded">
            <Trophy className="w-4 h-4 animate-bounce" />
          </span>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-white">Top Aviator Pilots</h3>
            <p className="text-[9px] text-zinc-500 uppercase tracking-widest">Global Live Leaderboard</p>
          </div>
        </div>
        
        {/* Help tooltip for demo aspect */}
        <div className="group relative">
          <HelpCircle className="w-4 h-4 text-zinc-500 hover:text-zinc-300 cursor-pointer" />
          <div className="absolute right-0 top-6 w-48 p-2 bg-[#0d0e12] text-[10px] text-zinc-400 border border-white/10 rounded shadow-xl hidden group-hover:block z-20">
            Ranked by accumulated virtual winnings. Play, land multipliers, and reach No. 1!
          </div>
        </div>
      </div>

      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
        {sortedEntries.map((pilot, idx) => {
          const isMe = pilot.username === currentUserUsername;
          const rankColors = [
            'bg-yellow-500/20 border border-yellow-500/30 text-yellow-500', 
            'bg-slate-500/20 border border-slate-500/30 text-slate-400', 
            'bg-orange-500/20 border border-orange-500/30 text-orange-500'
          ];

          return (
            <div
              key={pilot.username}
              className={`p-2.5 rounded-lg flex items-center justify-between gap-3 transition-all ${
                isMe ? 'bg-red-500/10 border border-red-500/20' : 'bg-white/[0.02] border border-white/5'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {/* Rank number */}
                <span className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold ${
                  idx < 3 ? rankColors[idx] : 'bg-white/5 text-slate-400 border border-white/5'
                }`}>
                  {idx + 1}
                </span>

                <img
                  src={pilot.avatar}
                  alt={pilot.username}
                  className="w-7 h-7 rounded-full object-cover border border-white/10"
                />

                <div className="min-w-0">
                  <p className={`text-xs font-bold truncate ${isMe ? 'text-red-400 font-black' : 'text-white'}`}>
                    {pilot.username} {isMe && <span className="text-[9px] font-normal text-zinc-500">(You)</span>}
                  </p>
                  <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">
                    Max Mult: <span className="text-red-500">{pilot.maxMultiplier.toFixed(2)}x</span>
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-black text-emerald-400 font-mono">
                  ₹{pilot.totalWon.toLocaleString()}
                </p>
                <p className="text-[8px] text-zinc-500 uppercase font-bold tracking-wider">Accumulated</p>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
