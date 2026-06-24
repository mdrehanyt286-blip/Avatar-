/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Award, CheckCircle2 } from 'lucide-react';
import { Achievement } from '../types';

interface AchievementsProps {
  achievements: Achievement[];
  onClaimReward: (id: string, rewardAmount: number) => void;
}

export const Achievements: React.FC<AchievementsProps> = ({ achievements, onClaimReward }) => {
  return (
    <div id="achievements-container" className="bg-[#111318] border border-white/5 rounded-xl p-4 space-y-4">
      <div className="flex items-center gap-2 border-b border-white/5 pb-3">
        <span className="p-1.5 bg-red-600/10 text-red-500 rounded">
          <Award className="w-4 h-4" />
        </span>
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-white">Achievements & Bonus</h3>
          <p className="text-[9px] text-zinc-500 uppercase tracking-widest">Unlocks Virtual Paisa</p>
        </div>
      </div>

      <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
        {achievements.map((ach) => {
          // Hardcode reward values for different achievements
          let reward = 250;
          if (ach.id === 'high-roller') reward = 1000;
          if (ach.id === 'milestone') reward = 500;
          if (ach.id === 'master') reward = 2500;

          return (
            <div
              key={ach.id}
              className={`p-3 rounded-lg border transition-all ${
                ach.isUnlocked
                  ? 'bg-white/[0.04] border-white/10'
                  : 'bg-white/[0.01] border-white/5 opacity-60'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span className="text-xl mt-0.5">{ach.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs font-bold truncate ${ach.isUnlocked ? 'text-white' : 'text-zinc-500'}`}>
                      {ach.title}
                    </p>
                    {ach.isUnlocked ? (
                      <span className="flex items-center gap-1 text-[9px] font-bold text-green-500 bg-green-500/10 px-1.5 py-0.5 rounded">
                        <CheckCircle2 className="w-3 h-3" /> Unlocked
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold text-slate-500 bg-[#0d0e12] border border-white/5 px-1.5 py-0.5 rounded">
                        Locked
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-0.5 leading-snug">{ach.description}</p>
                  
                  {ach.isUnlocked && (
                    <button
                      id={`claim-ach-btn-${ach.id}`}
                      onClick={() => onClaimReward(ach.id, reward)}
                      className="mt-2 w-full py-1 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white text-[10px] font-black uppercase tracking-wider rounded transition-all shadow-md"
                    >
                      Claim ₹{reward} Bonus
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
