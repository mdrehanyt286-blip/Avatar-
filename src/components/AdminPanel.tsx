/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, Layers, Award, AlertCircle, Trash2, Ban, CheckCircle2, ShieldAlert, TrendingUp, BarChart3, Mail,
  ArrowLeft, Check, X, CreditCard, PlusCircle, MinusCircle
} from 'lucide-react';
import { UserProfile, GameRound, Announcement, TransactionRequest } from '../types';

interface AdminPanelProps {
  onClose: () => void;
  users: UserProfile[];
  gameHistory: GameRound[];
  announcements: Announcement[];
  transactions: TransactionRequest[];
  upiSettings: { upiId: string; bankName: string; qrImageUrl: string };
  onToggleUserStatus: (email: string) => void;
  onAddAnnouncement: (message: string, type: 'info' | 'warning' | 'success') => void;
  onDeleteAnnouncement: (id: string) => void;
  isMaintenance: boolean;
  onToggleMaintenance: () => void;
  onApproveTransaction: (id: string) => void;
  onRejectTransaction: (id: string) => void;
  onAdjustUserBalance: (email: string, amount: number) => void;
  onUpdateUpiSettings: (settings: { upiId: string; bankName: string; qrImageUrl: string }) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  onClose,
  users,
  gameHistory,
  announcements,
  transactions,
  upiSettings,
  onToggleUserStatus,
  onAddAnnouncement,
  onDeleteAnnouncement,
  isMaintenance,
  onToggleMaintenance,
  onApproveTransaction,
  onRejectTransaction,
  onAdjustUserBalance,
  onUpdateUpiSettings,
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'rounds' | 'announcements' | 'transactions' | 'settings'>('users');
  const [annMsg, setAnnMsg] = useState('');
  const [annType, setAnnType] = useState<'info' | 'warning' | 'success'>('info');

  const [localUpiId, setLocalUpiId] = useState(upiSettings.upiId);
  const [localBankName, setLocalBankName] = useState(upiSettings.bankName);
  const [localQrImageUrl, setLocalQrImageUrl] = useState(upiSettings.qrImageUrl);
  const [searchQuery, setSearchQuery] = useState('');

  // Math totals
  const totalDemoBets = gameHistory.length * 12; // simulated scale
  const totalVolume = users.reduce((acc, curr) => acc + (1000 - curr.balance), 0);

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annMsg.trim()) return;
    onAddAnnouncement(annMsg.trim(), annType);
    setAnnMsg('');
  };

  return (
    <div id="admin-panel-container" className="fixed inset-0 z-50 bg-[#0d0e12] flex flex-col md:flex-row text-zinc-100 overflow-hidden">
      
      {/* On Mobile: Sticky top horizontal bar */}
      <div className="md:hidden flex items-center justify-between bg-[#111318] border-b border-white/5 p-4 sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-2">
          <button 
            onClick={onClose} 
            className="p-2 bg-white/5 rounded-lg text-zinc-300 hover:text-white border border-white/5 flex items-center justify-center"
          >
            <ArrowLeft className="w-4 h-4 text-red-500" />
          </button>
          <div>
            <span className="font-black text-xs uppercase tracking-wider text-white block">REHAN ADMIN</span>
            <span className="text-[8px] text-red-500 font-bold uppercase tracking-widest block">Control Panel</span>
          </div>
        </div>

        {/* Tab drop-down for mobile */}
        <select 
          value={activeTab} 
          onChange={(e) => setActiveTab(e.target.value as any)}
          className="bg-[#0d0e12] border border-white/10 text-xs font-bold text-white rounded-lg px-2.5 py-1.5 focus:outline-none cursor-pointer"
        >
          <option value="users">👤 User Base</option>
          <option value="rounds">✈️ Flight History</option>
          <option value="transactions">💳 Deposit & Withdraw</option>
          <option value="announcements">📢 Announcements</option>
          <option value="settings">⚙️ System States</option>
        </select>
      </div>

      {/* Admin Sidebar Navigation - Desktop ONLY */}
      <div className="hidden md:flex w-full md:w-64 bg-[#111318] border-b md:border-b-0 md:border-r border-white/5 p-5 flex-col justify-between shrink-0">
        <div>
          {/* Back Button above Logo */}
          <button
            onClick={onClose}
            className="mb-6 flex items-center gap-1.5 px-3 py-2 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white text-xs font-bold uppercase tracking-wider rounded-lg border border-white/5 w-full transition-all"
          >
            <ArrowLeft className="w-4 h-4 text-red-500" /> Back to Game
          </button>

          
          {/* Logo */}
          <div className="flex items-center gap-2 mb-8">
            <span className="w-8 h-8 rounded bg-red-600 text-white flex items-center justify-center font-black">👑</span>
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-white">REHAN AVIATOR</h2>
              <span className="text-[10px] text-red-500 font-bold uppercase tracking-widest">Admin Control Panel</span>
            </div>
          </div>

          <div className="space-y-1">
            <button
              id="admin-tab-users"
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'users' ? 'bg-red-600 text-white shadow-md shadow-red-600/20' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" /> User Base
            </button>
            <button
              id="admin-tab-rounds"
              onClick={() => setActiveTab('rounds')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'rounds' ? 'bg-red-600 text-white shadow-md shadow-red-600/20' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" /> Flight History
            </button>
            <button
              id="admin-tab-transactions"
              onClick={() => setActiveTab('transactions')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'transactions' ? 'bg-red-600 text-white shadow-md shadow-red-600/20' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <CreditCard className="w-4 h-4" /> Deposit & Withdraw
            </button>
            <button
              id="admin-tab-announcements"
              onClick={() => setActiveTab('announcements')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'announcements' ? 'bg-red-600 text-white shadow-md shadow-red-600/20' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Award className="w-4 h-4" /> Announcements
            </button>
            <button
              id="admin-tab-settings"
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'settings' ? 'bg-red-600 text-white shadow-md shadow-red-600/20' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <AlertCircle className="w-4 h-4" /> System States
            </button>
          </div>
        </div>

        {/* Exit admin */}
        <button
          id="exit-admin-btn"
          onClick={onClose}
          className="mt-6 w-full py-2 bg-[#0d0e12] hover:bg-white/5 text-zinc-200 text-xs font-bold rounded uppercase tracking-wider transition-all border border-white/5"
        >
          Exit Control Panel
        </button>
      </div>

      {/* Main Admin Content Panel - Scrollable naturally on mobile, contained on desktop */}
      <div className="flex-1 min-h-0 flex flex-col overflow-y-auto md:overflow-hidden bg-[#0d0e12]">
        
        {/* Status Dashboard Header */}
        <div className="p-6 border-b border-white/5 bg-[#111318]/40 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#111318] p-4 rounded-xl border border-white/5 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Registered Pilots</p>
              <h3 className="text-xl font-black text-white">{users.length}</h3>
            </div>
            <Users className="w-8 h-8 text-zinc-700" />
          </div>

          <div className="bg-[#111318] p-4 rounded-xl border border-white/5 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Rounds Played</p>
              <h3 className="text-xl font-black text-white">{gameHistory.length}</h3>
            </div>
            <TrendingUp className="w-8 h-8 text-red-500/50" />
          </div>

          <div className="bg-[#111318] p-4 rounded-xl border border-white/5 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Maintenance state</p>
              <h3 className="text-xl font-black text-white">{isMaintenance ? "ACTIVE" : "INACTIVE"}</h3>
            </div>
            <ShieldAlert className={`w-8 h-8 ${isMaintenance ? 'text-amber-500 animate-pulse' : 'text-zinc-700'}`} />
          </div>

          <div className="bg-[#111318] p-4 rounded-xl border border-white/5 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Avg Crash Point</p>
              <h3 className="text-xl font-black text-white">
                {(gameHistory.length > 0 
                  ? (gameHistory.reduce((acc, curr) => acc + curr.multiplier, 0) / gameHistory.length).toFixed(2)
                  : "0.00"
                )}x
              </h3>
            </div>
            <BarChart3 className="w-8 h-8 text-zinc-700" />
          </div>
        </div>

        {/* Dynamic Tab Panel content */}
        <div className="flex-1 p-6 overflow-visible md:overflow-y-auto">
          
          {activeTab === 'users' && (() => {
            const filteredUsers = users.filter(user => 
              user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
              user.email.toLowerCase().includes(searchQuery.toLowerCase())
            );
            return (
              <div id="admin-panel-users" className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-white uppercase tracking-wider">Pilot Base Management</h2>
                  
                  {/* Search input field */}
                  <div className="relative max-w-xs w-full">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search pilot name or email..."
                      className="w-full bg-[#111318] border border-white/10 rounded-lg py-2 px-3 pl-8 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500 font-bold"
                    />
                    <span className="absolute left-2.5 top-2.5 text-zinc-500 text-xs">🔍</span>
                  </div>
                </div>
                
                <div className="overflow-x-auto bg-[#111318] rounded-xl border border-white/5">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0d0e12] uppercase text-zinc-400 font-bold border-b border-white/5">
                      <tr>
                        <th className="p-4">Pilot Profile</th>
                        <th className="p-4">Registered</th>
                        <th className="p-4">Virtual Paisa Balance</th>
                        <th className="p-4">Referrals</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {filteredUsers.map((user) => (
                        <tr key={user.email} className={`hover:bg-white/5 ${user.isSuspended ? 'bg-red-950/5' : ''}`}>
                          <td className="p-4 flex items-center gap-3">
                            <img src={user.avatar} alt="avatar" className="w-8 h-8 rounded-full object-cover border border-white/10" />
                            <div>
                              <p className="font-bold text-white flex items-center gap-1">
                                {user.username}
                                {user.username === 'REHAN_BHAI' && (
                                  <span className="bg-red-600 text-white text-[8px] font-black uppercase px-1 py-0.5 rounded">ADMIN</span>
                                )}
                              </p>
                              <p className="text-[10px] text-zinc-500 flex items-center gap-1"><Mail className="w-3 h-3" /> {user.email}</p>
                            </div>
                          </td>
                          <td className="p-4 text-zinc-400">
                            {new Date(user.registeredAt).toLocaleDateString()}
                          </td>
                          <td className="p-4 font-black text-amber-500">
                            ₹{user.balance.toLocaleString()}
                          </td>
                          <td className="p-4 text-zinc-400">
                            {user.referralCount} users {user.referredBy && <span className="text-[10px] text-zinc-600">(Ref by: {user.referredBy})</span>}
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center gap-1.5 justify-end">
                              <button
                                onClick={() => {
                                  const amt = prompt(`Enter amount to ADD to ${user.username}'s balance:`);
                                  if (amt) {
                                    const parsed = parseFloat(amt);
                                    if (!isNaN(parsed) && parsed > 0) {
                                      onAdjustUserBalance(user.email, parsed);
                                    } else {
                                      alert('Please enter a valid positive number');
                                    }
                                  }
                                }}
                                className="px-2 py-1 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/25 text-[10px] font-bold rounded border border-emerald-500/20 transition-all flex items-center gap-1"
                                title="Add Balance"
                              >
                                <PlusCircle className="w-3.5 h-3.5" /> +₹
                              </button>
                              <button
                                onClick={() => {
                                  const amt = prompt(`Enter amount to DEDUCT from ${user.username}'s balance:`);
                                  if (amt) {
                                    const parsed = parseFloat(amt);
                                    if (!isNaN(parsed) && parsed > 0) {
                                      onAdjustUserBalance(user.email, -parsed);
                                    } else {
                                      alert('Please enter a valid positive number');
                                    }
                                  }
                                }}
                                className="px-2 py-1 bg-orange-500/10 text-orange-400 hover:bg-orange-500/25 text-[10px] font-bold rounded border border-orange-500/20 transition-all flex items-center gap-1"
                                title="Deduct Balance"
                              >
                                <MinusCircle className="w-3.5 h-3.5" /> -₹
                              </button>

                              {user.username !== 'REHAN_BHAI' && (
                                <button
                                  id={`suspend-user-btn-${user.username}`}
                                  onClick={() => onToggleUserStatus(user.email)}
                                  className={`px-3 py-1.5 rounded text-[10px] font-black uppercase tracking-wider transition-all ${
                                    user.isSuspended 
                                      ? 'bg-green-600/10 text-green-400 border border-green-900/30 hover:bg-green-600/20' 
                                      : 'bg-red-600/10 text-red-400 border border-red-900/30 hover:bg-red-600/20'
                                  }`}
                                >
                                  {user.isSuspended ? 'Reactivate' : 'Suspend'}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {filteredUsers.length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-zinc-500 italic">
                            No pilots found matching "{searchQuery}".
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {activeTab === 'rounds' && (
            <div id="admin-panel-rounds" className="space-y-4">
              <h2 className="text-base font-bold text-white uppercase tracking-wider">Flight Round Audits (Provably Fair)</h2>

              <div className="overflow-x-auto bg-[#111318] rounded-xl border border-white/5">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0d0e12] uppercase text-zinc-400 font-bold border-b border-white/5">
                    <tr>
                      <th className="p-4">Round Time</th>
                      <th className="p-4">Crash Multiplier</th>
                      <th className="p-4">Provably Fair Hex Hash</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono">
                    {gameHistory.map((round) => (
                      <tr key={round.id} className="hover:bg-white/5">
                        <td className="p-4 text-zinc-400">
                          {new Date(round.timestamp).toLocaleTimeString()}
                        </td>
                        <td className={`p-4 font-black ${round.multiplier >= 2.0 ? 'text-green-500' : 'text-red-500'}`}>
                          {round.multiplier.toFixed(2)}x
                        </td>
                        <td className="p-4 text-zinc-500 text-[10px] truncate max-w-xs">
                          {round.hash}
                        </td>
                      </tr>
                    ))}
                    {gameHistory.length === 0 && (
                      <tr>
                        <td colSpan={3} className="p-8 text-center text-zinc-500">
                          No flight simulator rounds registered yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'announcements' && (
            <div id="admin-panel-announcements" className="space-y-6">
              <div>
                <h2 className="text-base font-bold text-white uppercase tracking-wider mb-4">Post Live Banner Announcement</h2>
                
                <form onSubmit={handlePostAnnouncement} className="bg-[#111318] p-5 rounded-xl border border-white/5 space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-zinc-400 mb-1">Message Content</label>
                    <textarea
                      id="announcement-textarea"
                      required
                      value={annMsg}
                      onChange={(e) => setAnnMsg(e.target.value)}
                      placeholder="e.g. VIP tournament live tonight!"
                      className="w-full bg-[#0d0e12] border border-white/10 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-red-500"
                      rows={3}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                    <div className="flex gap-2">
                      {(['info', 'warning', 'success'] as const).map((type) => (
                        <button
                          id={`ann-type-${type}`}
                          type="button"
                          key={type}
                          onClick={() => setAnnType(type)}
                          className={`px-3 py-1.5 rounded text-xs font-bold uppercase transition-all ${
                            annType === type 
                              ? 'bg-red-600 text-white' 
                              : 'bg-white/10 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>

                    <button
                      id="submit-ann-btn"
                      type="submit"
                      className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-wider rounded transition-all"
                    >
                      Post Broadcast
                    </button>
                  </div>
                </form>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Active Broadcasts</h3>
                <div className="space-y-2">
                  {announcements.map((ann) => (
                    <div key={ann.id} className="p-4 bg-[#111318] border border-white/5 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`w-2.5 h-2.5 rounded-full ${
                          ann.type === 'success' ? 'bg-green-500' : ann.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                        }`} />
                        <div>
                          <p className="text-xs text-white font-semibold">{ann.message}</p>
                          <p className="text-[10px] text-zinc-500">{new Date(ann.timestamp).toLocaleTimeString()}</p>
                        </div>
                      </div>
                      <button
                        id={`delete-ann-btn-${ann.id}`}
                        onClick={() => onDeleteAnnouncement(ann.id)}
                        className="text-zinc-500 hover:text-red-500 p-1.5 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {announcements.length === 0 && (
                    <p className="text-xs text-zinc-500 italic">No broadcast announcements running.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'transactions' && (() => {
            const filteredTransactions = transactions.filter(tx => 
              tx.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
              (tx.transactionId && tx.transactionId.toLowerCase().includes(searchQuery.toLowerCase())) ||
              (tx.upiId && tx.upiId.toLowerCase().includes(searchQuery.toLowerCase()))
            );
            return (
              <div id="admin-panel-transactions" className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-white uppercase tracking-wider">Deposit & Withdrawal Requests</h2>
                    <span className="text-[10px] text-zinc-500 font-bold uppercase block mt-0.5">Transaction Audit Pipeline</span>
                  </div>

                  {/* Search / Filter statements input */}
                  <div className="relative max-w-xs w-full">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search pilot, UPI, or Ref No..."
                      className="w-full bg-[#111318] border border-white/10 rounded-lg py-2 px-3 pl-8 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500 font-bold"
                    />
                    <span className="absolute left-2.5 top-2.5 text-zinc-500 text-xs">🔍</span>
                  </div>
                </div>

                <div className="overflow-x-auto bg-[#111318] rounded-xl border border-white/5">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#0d0e12] uppercase text-zinc-400 font-bold border-b border-white/5">
                      <tr>
                        <th className="p-4">Timestamp</th>
                        <th className="p-4">Pilot Profile</th>
                        <th className="p-4">Type</th>
                        <th className="p-4">Requested Amount</th>
                        <th className="p-4">UPI / Ref Details</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {filteredTransactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-white/5">
                          <td className="p-4 text-zinc-400 font-mono">
                            {new Date(tx.timestamp).toLocaleString()}
                          </td>
                          <td className="p-4 font-bold text-white">
                            {tx.username}
                          </td>
                          <td className="p-4 font-bold">
                            {tx.type === 'deposit' ? (
                              <span className="text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 uppercase text-[9px] font-black tracking-wider">Deposit</span>
                            ) : (
                              <span className="text-orange-400 px-2 py-0.5 rounded bg-orange-500/10 border border-orange-500/20 uppercase text-[9px] font-black tracking-wider">Withdraw</span>
                            )}
                          </td>
                          <td className="p-4 font-black text-amber-500">
                            ₹{tx.amount.toLocaleString()}
                          </td>
                          <td className="p-4 text-zinc-300 font-mono text-[11px]">
                            {tx.type === 'deposit' ? (
                              <div>
                                <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">UPI Ref No.</p>
                                <p className="text-zinc-200">{tx.transactionId || 'N/A'}</p>
                              </div>
                            ) : (
                              <div>
                                <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Destination UPI ID</p>
                                <p className="text-zinc-200">{tx.upiId || 'N/A'}</p>
                              </div>
                            )}
                          </td>
                          <td className="p-4">
                            {tx.status === 'pending' && (
                              <span className="px-2.5 py-1 text-[9px] font-bold bg-yellow-500/10 text-yellow-500 rounded-full border border-yellow-500/20 animate-pulse">PENDING</span>
                            )}
                            {tx.status === 'approved' && (
                              <span className="px-2.5 py-1 text-[9px] font-bold bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/25">APPROVED</span>
                            )}
                            {tx.status === 'rejected' && (
                              <span className="px-2.5 py-1 text-[9px] font-bold bg-red-500/10 text-red-400 rounded-full border border-red-500/25">REJECTED</span>
                            )}
                          </td>
                          <td className="p-4 text-right">
                            {tx.status === 'pending' ? (
                              <div className="flex items-center gap-2 justify-end">
                                <button
                                  onClick={() => onApproveTransaction(tx.id)}
                                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] uppercase rounded flex items-center gap-1 shadow-md shadow-emerald-600/10 transition-all cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" /> Approve
                                </button>
                                <button
                                  onClick={() => onRejectTransaction(tx.id)}
                                  className="px-2.5 py-1.5 bg-red-600 hover:bg-red-500 text-white font-black text-[10px] uppercase rounded flex items-center gap-1 shadow-md shadow-red-600/10 transition-all cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" /> Reject
                                </button>
                              </div>
                            ) : (
                              <span className="text-zinc-600 text-[10px] italic">No further action</span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {filteredTransactions.length === 0 && (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-zinc-500 italic">
                            No deposit or withdrawal requests in queue matching "{searchQuery}".
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {activeTab === 'settings' && (
            <div id="admin-panel-settings" className="space-y-6">
              <h2 className="text-base font-bold text-white uppercase tracking-wider">System State Adjustments</h2>

              <div className="bg-[#111318] p-6 rounded-xl border border-white/5 flex items-center justify-between">
                <div className="space-y-1 pr-4">
                  <h3 className="text-sm font-bold text-white">Emergency Maintenance Mode</h3>
                  <p className="text-xs text-zinc-400 max-w-md">
                    Activating maintenance mode blocks any standard user login gates and displays a professional alert banner to prevent game crashes during database updates.
                  </p>
                </div>

                <button
                  id="toggle-maintenance-btn"
                  onClick={onToggleMaintenance}
                  className={`px-6 py-3 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
                    isMaintenance 
                      ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30 animate-pulse' 
                      : 'bg-[#0d0e12] border border-white/5 text-zinc-400 hover:text-white'
                  }`}
                >
                  {isMaintenance ? 'Deactivate Maintenance' : 'Activate Maintenance'}
                </button>
              </div>

              {/* UPI & QR Code Configuration Form */}
              <div className="bg-[#111318] p-6 rounded-xl border border-white/5 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">UPI & QR Code Configuration</h3>
                <p className="text-xs text-zinc-400">
                  Configure the UPI Address and Bank Name displayed on the user's deposit popup screen. You can also paste a custom direct Image URL or Base64 DataURL for your PhonePe QR code.
                </p>

                <div className="space-y-3.5 pt-2">
                  <div>
                    <label className="block text-[10px] uppercase text-zinc-500 font-bold mb-1">UPI Address / ID</label>
                    <input
                      type="text"
                      value={localUpiId}
                      onChange={(e) => setLocalUpiId(e.target.value)}
                      placeholder="e.g. 6206800093@ybl"
                      className="w-full bg-[#0d0e12] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-red-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase text-zinc-500 font-bold mb-1">Bank Display Name</label>
                    <input
                      type="text"
                      value={localBankName}
                      onChange={(e) => setLocalBankName(e.target.value)}
                      placeholder="e.g. Bank Of Baroda - 9142"
                      className="w-full bg-[#0d0e12] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase text-zinc-500 font-bold mb-1">Custom QR Image URL (Optional)</label>
                    <input
                      type="text"
                      value={localQrImageUrl}
                      onChange={(e) => setLocalQrImageUrl(e.target.value)}
                      placeholder="e.g. https://example.com/my-qr.png (leave blank for automatic QR)"
                      className="w-full bg-[#0d0e12] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!localUpiId.trim()) {
                        alert('UPI ID is required.');
                        return;
                      }
                      onUpdateUpiSettings({
                        upiId: localUpiId.trim(),
                        bankName: localBankName.trim() || 'Bank Of Baroda - 9142',
                        qrImageUrl: localQrImageUrl.trim()
                      });
                      alert('UPI and QR Code settings updated successfully!');
                    }}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase rounded-lg shadow-lg shadow-red-600/15 transition-all cursor-pointer"
                  >
                    Save QR Code Settings
                  </button>
                </div>
              </div>

              <div className="bg-[#111318] p-6 rounded-xl border border-white/5 space-y-4">
                <h3 className="text-sm font-bold text-white">Telegram Creator Links</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-[#0d0e12] border border-white/5 rounded-lg">
                    <p className="text-zinc-500 uppercase tracking-widest font-black text-[9px] mb-1">Developer Username</p>
                    <p className="text-white font-bold">@REHAN_BHAI</p>
                  </div>
                  <div className="p-4 bg-[#0d0e12] border border-white/5 rounded-lg">
                    <p className="text-zinc-500 uppercase tracking-widest font-black text-[9px] mb-1">Official Telegram Channel</p>
                    <p className="text-red-500 font-bold">@REHAN_BHAI</p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
