/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, HeartHandshake, EyeOff, FileText, CheckCircle2 } from 'lucide-react';

interface LegalModalProps {
  onAccept: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ onAccept }) => {
  const [activeTab, setActiveTab] = useState<'age' | 'terms' | 'privacy'>('age');
  const [is18Confirmed, setIs18Confirmed] = useState<boolean | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState<boolean>(false);

  const handleFinish = () => {
    if (is18Confirmed && acceptedTerms && acceptedPrivacy) {
      onAccept();
    }
  };

  return (
    <div id="legal-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 overflow-y-auto">
      <div id="legal-card" className="w-full max-w-2xl bg-[#111318] border border-white/5 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Banner Headers */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-red-950/10 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center font-bold text-white text-sm">18+</span>
            <div>
              <h2 className="text-xl font-black text-white tracking-widest uppercase">REHAN AVIATOR</h2>
              <p className="text-xs text-zinc-400">Security Gate & Legal Disclaimers</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-zinc-800/60 px-3 py-1 rounded-full text-xs text-amber-500 font-semibold">
            <ShieldCheck className="w-4 h-4" /> Secure Verification
          </div>
        </div>

        {/* Steps Tab Navigation */}
        <div className="flex border-b border-white/5 bg-[#0d0e12]/50">
          <button
            id="tab-age"
            onClick={() => setActiveTab('age')}
            className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
              activeTab === 'age' 
                ? 'border-red-500 text-red-500 bg-red-950/10' 
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            1. Age Gate
          </button>
          <button
            id="tab-terms"
            disabled={is18Confirmed !== true}
            onClick={() => setActiveTab('terms')}
            className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider border-b-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              activeTab === 'terms' 
                ? 'border-red-500 text-red-500 bg-red-950/10' 
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            2. Terms & Conditions
          </button>
          <button
            id="tab-privacy"
            disabled={is18Confirmed !== true || !acceptedTerms}
            onClick={() => setActiveTab('privacy')}
            className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider border-b-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              activeTab === 'privacy' 
                ? 'border-red-500 text-red-500 bg-red-950/10' 
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            3. Privacy Policy
          </button>
        </div>

        {/* Content Region */}
        <div className="p-6 overflow-y-auto flex-1 text-sm text-zinc-300 leading-relaxed">
          {activeTab === 'age' && (
            <div id="panel-age" className="space-y-6 text-center py-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-red-600/10 border-2 border-red-500 flex items-center justify-center text-red-500 text-3xl font-black shadow-lg shadow-red-500/10">
                18+
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white">Age Verification Required</h3>
                <p className="text-zinc-400 max-w-md mx-auto">
                  You must be at least 18 years of age or older to enter REHAN AVIATOR. This simulator represents a high-adrenaline game and includes intense animation sequences.
                </p>
              </div>

              <div className="flex justify-center gap-4 pt-4">
                <button
                  id="age-no"
                  onClick={() => setIs18Confirmed(false)}
                  className={`px-8 py-3 rounded-lg font-bold border transition-all ${
                    is18Confirmed === false 
                      ? 'bg-red-500/10 border-red-500 text-red-500' 
                      : 'border-zinc-800 text-zinc-400 hover:bg-zinc-800'
                  }`}
                >
                  I am Under 18
                </button>
                <button
                  id="age-yes"
                  onClick={() => {
                    setIs18Confirmed(true);
                    setActiveTab('terms');
                  }}
                  className={`px-8 py-3 rounded-lg font-bold border transition-all ${
                    is18Confirmed === true 
                      ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-600/35' 
                      : 'border-zinc-700 bg-zinc-800 hover:bg-zinc-700 text-white'
                  }`}
                >
                  I am 18 or Older
                </button>
              </div>

              {is18Confirmed === false && (
                <div className="p-4 bg-red-950/30 border border-red-900/50 rounded-lg text-red-400 text-xs text-center max-w-sm mx-auto">
                  Access blocked. You must be over 18 to participate. Please close the browser window.
                </div>
              )}
            </div>
          )}

          {activeTab === 'terms' && (
            <div id="panel-terms" className="space-y-4">
              <div className="flex items-center gap-2 text-white font-bold text-base mb-2">
                <FileText className="w-5 h-5 text-red-500" /> Terms of Service & Simulation Usage
              </div>
              <div className="bg-[#0d0e12] p-4 rounded-lg border border-white/5 h-64 overflow-y-auto text-xs space-y-3 text-zinc-400">
                <p className="font-bold text-zinc-200">Welcome to REHAN AVIATOR ("The Game").</p>
                <p>1. <strong>Simulation Purpose:</strong> The Game is purely an entertainment flight simulator featuring virtual demo currency named "Virtual Paisa". No actual real-money deposits, credit card transactions, or cashouts exist.</p>
                <p>2. <strong>Intellectual Property:</strong> All system designs, software code, UI motifs, airplane curves, sounds, and logo emblems are ownership of REHAN_BHAI and his respective channels.</p>
                <p>3. <strong>Anti-Cheat Policies:</strong> Players must not engage in external network bots, memory scanners, browser extension trainers, or click macros to fake higher scores or leaderboards. Accounts flagged for security violations will face permanent suspension by our server-side check routines.</p>
                <p>4. <strong>Account Responsibility:</strong> You are fully responsible for preserving your session login details. Virtual Paisa balances cannot be transferred, sold, or aggregated across external users.</p>
              </div>

              <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold select-none">
                  <input
                    id="checkbox-terms"
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="w-4 h-4 accent-red-600 rounded bg-zinc-950 border-zinc-800"
                  />
                  <span>I read, understood, and accept all Terms of Service.</span>
                </label>

                <button
                  id="btn-terms-next"
                  disabled={!acceptedTerms}
                  onClick={() => setActiveTab('privacy')}
                  className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase rounded disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Next Step
                </button>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div id="panel-privacy" className="space-y-4">
              <div className="flex items-center gap-2 text-white font-bold text-base mb-2">
                <EyeOff className="w-5 h-5 text-red-500" /> Interactive Privacy Policy
              </div>
              <div className="bg-[#0d0e12] p-4 rounded-lg border border-white/5 h-64 overflow-y-auto text-xs space-y-3 text-zinc-400">
                <p className="font-bold text-zinc-200">How we manage, cache, and secure account configurations:</p>
                <p>1. <strong>Collection of Information:</strong> We store basic profile structures (username, email hashed passwords, list of achievements, game transaction rounds) in our local datastore. We do not track external IP addresses, device serial keys, or geographic GPS coords.</p>
                <p>2. <strong>Browser Storage Usage:</strong> Local storage is leveraged purely to prevent automatic session expiration and memorize custom preferences (such as audio volume, music mute state, or UI theme choices).</p>
                <p>3. <strong>Third-Party Integrations:</strong> No third-party ad networks, telemetry trackers, pixel tags, or cookie aggregators are active. Your account metrics are solely utilized inside REHAN AVIATOR.</p>
                <p>4. <strong>Your Rights:</strong> You can contact administration inside the dashboard or channels to fully purge, reset, or wipe your user parameters from the flight history lists.</p>
              </div>

              <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold select-none">
                  <input
                    id="checkbox-privacy"
                    type="checkbox"
                    checked={acceptedPrivacy}
                    onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                    className="w-4 h-4 accent-red-600 rounded bg-zinc-950 border-zinc-800"
                  />
                  <span>I accept the Privacy Policy.</span>
                </label>

                <button
                  id="btn-finish-legal"
                  disabled={!acceptedTerms || !acceptedPrivacy}
                  onClick={handleFinish}
                  className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white font-bold text-xs uppercase rounded disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" /> Enter Game
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Status Indicators */}
        <div className="p-4 bg-[#0d0e12] border-t border-white/5 rounded-b-2xl text-[10px] text-zinc-500 flex justify-between">
          <span>REHAN AVIATOR © 2026</span>
          <span className="flex items-center gap-1"><HeartHandshake className="w-3 h-3 text-red-500" /> Play Responsibly</span>
        </div>

      </div>
    </div>
  );
};
