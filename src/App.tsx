/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, Minus, TrendingUp, Compass, Volume2, VolumeX, ShieldAlert, Gift, 
  Send, Users, Award, PlayCircle, Star, Sparkles, ExternalLink, RefreshCw, Share2
} from 'lucide-react';

import { UserProfile, GameRound, Bet, Achievement, Announcement, LeaderboardEntry, TransactionRequest } from './types';
import { generateMultiplier, sha256 } from './components/ProvablyFair';
import { audio } from './components/AudioEngine';

import { LegalModal } from './components/LegalModal';
import { AuthScreen } from './components/AuthScreen';
import { AdminPanel } from './components/AdminPanel';
import { Achievements } from './components/Achievements';
import { Leaderboard } from './components/Leaderboard';
import { CanvasScene } from './components/CanvasScene';
import { UPIQRCode } from './components/UPIQRCode';

// Pre-populated simulation transactions
const INITIAL_TRANSACTIONS: TransactionRequest[] = [
  {
    id: 'tx-1',
    username: 'LuckyAviator',
    type: 'deposit',
    amount: 5000,
    status: 'pending',
    timestamp: Date.now() - 120000,
    transactionId: '123498761102'
  },
  {
    id: 'tx-2',
    username: 'AlphaBurner',
    type: 'withdrawal',
    amount: 1500,
    status: 'pending',
    timestamp: Date.now() - 60000,
    upiId: 'alphaburner@paytm'
  }
];

// Simulated database seed to start with
const INITIAL_PILOTS: UserProfile[] = [
  {
    email: 'rehanvipmd@gmail.com',
    username: 'REHAN_BHAI',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80',
    balance: 50000,
    registeredAt: '2026-06-20T10:00:00.000Z',
    isSuspended: false,
    referralCount: 4,
  },
  {
    email: 'pilot@example.com',
    username: 'LuckyAviator',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
    balance: 1000,
    registeredAt: '2026-06-21T11:00:00.000Z',
    isSuspended: false,
    referralCount: 1,
  },
  {
    email: 'jet@example.com',
    username: 'AlphaBurner',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
    balance: 4500,
    registeredAt: '2026-06-22T08:30:00.000Z',
    isSuspended: false,
    referralCount: 0,
  },
];

const INITIAL_ROUNDS: GameRound[] = [
  { id: 'r1', timestamp: Date.now() - 600000, multiplier: 1.84, hash: 'a12fcbde398897fa001' },
  { id: 'r2', timestamp: Date.now() - 500000, multiplier: 3.42, hash: 'fec110de87b321c889a' },
  { id: 'r3', timestamp: Date.now() - 400000, multiplier: 1.12, hash: 'cb477ef9a82bb21bc3e' },
  { id: 'r4', timestamp: Date.now() - 300000, multiplier: 2.05, hash: '99afcb123e445bbf2d3' },
  { id: 'r5', timestamp: Date.now() - 200000, multiplier: 1.00, hash: '77acfb89d4ee1bcfaee' },
  { id: 'r6', timestamp: Date.now() - 100000, multiplier: 5.12, hash: 'd89cbe33f112bcda2bb' },
];

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first-flight', title: 'First Takeoff', description: 'Participate in any Aviator flight simulator round.', icon: '✈', isUnlocked: false },
  { id: 'lucky-cashout', title: 'Lucky Cashout', description: 'Cashout at any multiplier exceeding 2.0x.', icon: '⭐', isUnlocked: false },
  { id: 'high-roller', title: 'High Roller', description: 'Bet at least ₹1,000 on a single airplane run.', icon: '💸', isUnlocked: false },
  { id: 'milestone', title: 'Double Target', description: 'Cashout at exactly 3.0x or higher.', icon: '🎯', isUnlocked: false },
  { id: 'master', title: 'Sky King Master', description: 'Accumulate ₹10,000 in virtual flight payouts.', icon: '👑', isUnlocked: false },
];

const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { username: 'REHAN_BHAI', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80', maxMultiplier: 12.5, totalWon: 25000 },
  { username: 'LuckyAviator', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80', maxMultiplier: 4.80, totalWon: 850 },
  { username: 'AlphaBurner', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80', maxMultiplier: 9.33, totalWon: 6800 },
];

const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  { id: 'ann-1', message: '👑 Welcome to REHAN AVIATOR! Built by REHAN_BHAI. Telegram: @REHAN_BHAI 👑', type: 'success', timestamp: Date.now() },
  { id: 'ann-2', message: 'Enjoy premium physics flight multiplier crash math loops!', type: 'info', timestamp: Date.now() - 3600 },
];

export default function App() {
  // State management
  const [legalAccepted, setLegalAccepted] = useState<boolean>(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isMaintenance, setIsMaintenance] = useState<boolean>(false);

  // Admin and lists
  const [allUsers, setAllUsers] = useState<UserProfile[]>(INITIAL_PILOTS);
  const [gameHistory, setGameHistory] = useState<GameRound[]>(INITIAL_ROUNDS);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(INITIAL_LEADERBOARD);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);

  // Transactions State (persistent)
  const [transactions, setTransactions] = useState<TransactionRequest[]>(() => {
    const saved = localStorage.getItem('rehan_aviator_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });
  const [isDepositOpen, setIsDepositOpen] = useState<boolean>(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState<boolean>(false);

  // Dynamic UPI settings state
  const [upiSettings, setUpiSettings] = useState<{
    upiId: string;
    bankName: string;
    qrImageUrl: string;
  }>(() => {
    const saved = localStorage.getItem('rehan_aviator_upi_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.upiId === 'rehanvipmd@ybl') {
          parsed.upiId = '6206800093@ybl';
          localStorage.setItem('rehan_aviator_upi_settings', JSON.stringify(parsed));
        }
        return parsed;
      } catch (e) {
        // Fallback on parse error
      }
    }
    return {
      upiId: '6206800093@ybl',
      bankName: 'Bank Of Baroda - 9142',
      qrImageUrl: ''
    };
  });

  const handleUpdateUpiSettings = (newSettings: { upiId: string; bankName: string; qrImageUrl: string }) => {
    setUpiSettings(newSettings);
    localStorage.setItem('rehan_aviator_upi_settings', JSON.stringify(newSettings));
  };

  // Flight logic engine states
  const [gameState, setGameState] = useState<'idle' | 'takeoff' | 'flying' | 'crashed'>('idle');
  const [currentMultiplier, setCurrentMultiplier] = useState<number>(1.00);
  const [crashPoint, setCrashPoint] = useState<number>(1.00);
  const [nextSeed, setNextSeed] = useState<string>('');
  const [countdown, setCountdown] = useState<number>(0);

  // Canvas positions
  const [planeOffset, setPlaneOffset] = useState<{ x: number; y: number }>({ x: 0.1, y: 0.1 });
  const [trailPoints, setTrailPoints] = useState<{ x: number; y: number }[]>([]);

  // Bet States
  const [betAmount, setBetAmount] = useState<number>(100);
  const [autoCashoutValue, setAutoCashoutValue] = useState<string>('2.0');
  const [isAutoEnabled, setIsAutoEnabled] = useState<boolean>(false);
  const [activeBet, setActiveBet] = useState<Bet | null>(null);
  const [roundBets, setRoundBets] = useState<Bet[]>([]);

  // General state
  const [activeReferralModal, setActiveReferralModal] = useState<boolean>(false);
  const [dailyClaimed, setDailyClaimed] = useState<boolean>(false);
  const [lastCrashStatus, setLastCrashStatus] = useState<string>('');

  // Deposit/Withdrawal form states
  const [depAmount, setDepAmount] = useState<string>('500');
  const [depRef, setDepRef] = useState<string>('');
  const [witAmount, setWitAmount] = useState<string>('500');
  const [witUpi, setWitUpi] = useState<string>('');

  // Refs for frame timing loops
  const animationRef = useRef<number | null>(null);
  const currentMultRef = useRef<number>(1.00);

  // Initialize seed & volume state
  useEffect(() => {
    // Check if legalAccepted or user already exist in storage
    const legal = localStorage.getItem('rehan_aviator_legal_accepted');
    if (legal === 'true') {
      setLegalAccepted(true);
    }
    const storedUser = localStorage.getItem('rehan_aviator_current_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    generateNewSeed();
  }, []);

  const generateNewSeed = () => {
    const randomHex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    setNextSeed(randomHex);
  };

  // Sound Engine Mute toggle Sync
  const toggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    audio.setMuted(nextMute);
  };

  // Safe persist for User Structure
  const saveUser = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    localStorage.setItem('rehan_aviator_current_user', JSON.stringify(updatedUser));
    // Also sync back to user db
    setAllUsers(prev => prev.map(u => u.email === updatedUser.email ? updatedUser : u));
  };

  const saveTransactions = (updatedTx: TransactionRequest[]) => {
    setTransactions(updatedTx);
    localStorage.setItem('rehan_aviator_transactions', JSON.stringify(updatedTx));
  };

  const handleApproveTransaction = (id: string) => {
    const tx = transactions.find(t => t.id === id);
    if (!tx) return;

    // Update transaction status
    const updatedTransactions = transactions.map(t => t.id === id ? { ...t, status: 'approved' as const } : t);
    saveTransactions(updatedTransactions);

    // Apply the balance adjustment to the matching user in the system
    const matchedUser = allUsers.find(u => u.username === tx.username);
    if (matchedUser) {
      const amountDiff = tx.type === 'deposit' ? tx.amount : -tx.amount;
      const updatedUser = { ...matchedUser, balance: Math.max(0, matchedUser.balance + amountDiff) };
      
      // Update users database
      setAllUsers(prev => prev.map(u => u.email === matchedUser.email ? updatedUser : u));

      // If current user is the matched user, also sync state and localstorage
      if (user && user.username === tx.username) {
        saveUser(updatedUser);
      }
    }
    alert(`Transaction approved successfully for ${tx.username}`);
  };

  const handleRejectTransaction = (id: string) => {
    const tx = transactions.find(t => t.id === id);
    if (!tx) return;

    const updatedTransactions = transactions.map(t => t.id === id ? { ...t, status: 'rejected' as const } : t);
    saveTransactions(updatedTransactions);
    alert(`Transaction rejected for ${tx.username}`);
  };

  const handleAdjustUserBalance = (email: string, amount: number) => {
    const matchedUser = allUsers.find(u => u.email === email);
    if (!matchedUser) return;

    const updatedUser = { ...matchedUser, balance: Math.max(0, matchedUser.balance + amount) };
    setAllUsers(prev => prev.map(u => u.email === email ? updatedUser : u));

    if (user && user.email === email) {
      saveUser(updatedUser);
    }
  };

  // Handle Legal Access Accept Action
  const handleLegalAccept = () => {
    setLegalAccepted(true);
    localStorage.setItem('rehan_aviator_legal_accepted', 'true');
  };

  // Handle Login success callback
  const handleLoginSuccess = (signedUser: UserProfile) => {
    setUser(signedUser);
    localStorage.setItem('rehan_aviator_current_user', JSON.stringify(signedUser));
    
    // Auto populate custom leaderboard slot if not exists
    const hasRank = leaderboard.some(l => l.username === signedUser.username);
    if (!hasRank) {
      setLeaderboard(prev => [...prev, {
        username: signedUser.username,
        avatar: signedUser.avatar,
        maxMultiplier: 1.00,
        totalWon: 0
      }]);
    }
  };

  const handleRegisterUser = (newUser: UserProfile) => {
    setAllUsers(prev => [...prev, newUser]);
  };

  // Daily Rewards Claim virtual cash helper
  const claimDailyReward = () => {
    if (!user || dailyClaimed) return;
    const bonus = 250;
    const updated = { ...user, balance: user.balance + bonus };
    saveUser(updated);
    setDailyClaimed(true);
    audio.playCashout();
    alert(`₹${bonus} Virtual Paisa added to your account!`);
  };

  // Referral bonus claim logic
  const inviteFriend = (friendName: string) => {
    if (!user || !friendName.trim()) return;
    // Credit referral count
    const updated = {
      ...user,
      referralCount: user.referralCount + 1,
      balance: user.balance + 300 // award user ₹300 bonus
    };
    saveUser(updated);
    alert(`Invitation dispatched to ${friendName}! You received ₹300 reward.`);
  };

  // Start next game flight cycle
  const startNextRoundCountdown = () => {
    setCountdown(6); // 6 seconds betting period before airplane starts engine
    setGameState('idle');
    setCurrentMultiplier(1.00);
    currentMultRef.current = 1.00;
    setPlaneOffset({ x: 0.1, y: 0.15 });
    setTrailPoints([{ x: 0.1, y: 0.15 }]);

    // Simulated virtual other users placing bets
    const mockPilots = allUsers.filter(u => u.username !== user?.username);
    const mockRoundBets: Bet[] = mockPilots.map((p, idx) => ({
      id: `b-${idx}-${Date.now()}`,
      username: p.username,
      amount: [50, 100, 250, 500, 1000][Math.floor(Math.random() * 5)],
      timestamp: Date.now(),
      isAuto: Math.random() > 0.5,
    }));
    setRoundBets(mockRoundBets);
  };

  // Handle countdown ticking down
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(prev => prev - 1);
        audio.playTick();
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && gameState === 'idle' && user) {
      // Trigger aircraft flight!
      launchFlight();
    }
  }, [countdown, gameState, user]);

  // Run the core Game flight mechanics loop
  const launchFlight = () => {
    const calculatedCrash = generateMultiplier(nextSeed);
    setCrashPoint(calculatedCrash);
    setGameState('takeoff');
    generateNewSeed();

    // Start Synthesizer Engine Sound
    audio.startEngine();

    let start: number | null = null;
    currentMultRef.current = 1.00;
    setCurrentMultiplier(1.00);

    // Track points for the flight path trail
    const points = [{ x: 0.1, y: 0.15 }];
    setTrailPoints(points);

    const animationLoop = (timestamp: number) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;

      // Accelerating multiplier speed over time
      // Formula curves smoothly mimicking Aviator game rhythm
      const rawMult = 1.00 + Math.pow(elapsed / 3000, 1.8);
      const formattedMult = Math.round(rawMult * 100) / 100;

      if (formattedMult >= calculatedCrash) {
        // Plane CRASHES / Flies Away!
        setGameState('crashed');
        setCurrentMultiplier(calculatedCrash);
        currentMultRef.current = calculatedCrash;

        // Sound effect crash explosion
        audio.playCrash();

        // Save round in global histories
        const newRound: GameRound = {
          id: `r-${Date.now()}`,
          timestamp: Date.now(),
          multiplier: calculatedCrash,
          hash: nextSeed
        };
        setGameHistory(prev => [newRound, ...prev]);

        // Resolve bets (if active bet wasn't cashed out, it's lost)
        setActiveBet(null);

        // Auto trigger next round countdown in 4 seconds
        setTimeout(() => {
          startNextRoundCountdown();
        }, 4000);
      } else {
        // Plane is flying smoothly, update flight path trail and position
        setCurrentMultiplier(formattedMult);
        currentMultRef.current = formattedMult;
        audio.updateEnginePitch(formattedMult);

        // Handle auto-cashout check
        if (activeBet && isAutoEnabled) {
          const autoVal = parseFloat(autoCashoutValue);
          if (!isNaN(autoVal) && formattedMult >= autoVal) {
            triggerCashout(autoVal);
          }
        }

        // Simulating mock pilots auto-cashing out on screen
        setRoundBets(prev => 
          prev.map(b => {
            if (!b.cashoutMultiplier && Math.random() < 0.04 && formattedMult > 1.2) {
              const won = Math.round(b.amount * formattedMult);
              // Trigger leaderboard updates if they win high amount
              updateLeaderboardEntry(b.username, formattedMult, won);
              return { ...b, cashoutMultiplier: formattedMult, wonAmount: won };
            }
            return b;
          })
        );

        // Update aircraft canvas curve coordinates (Starts at 0.1 and scales up)
        const progressX = 0.1 + (elapsed / 18000) * 0.75;
        const progressY = 0.15 + (Math.sin(elapsed / 2500) * 0.25) + (elapsed / 25000) * 0.4;
        
        const boundedX = Math.min(progressX, 0.85);
        const boundedY = Math.min(progressY, 0.75);

        setPlaneOffset({ x: boundedX, y: boundedY });
        
        // Append trail points periodically
        if (Math.random() < 0.3) {
          points.push({ x: boundedX, y: boundedY });
          setTrailPoints([...points]);
        }

        // Loop animation frame
        animationRef.current = requestAnimationFrame(animationLoop);
      }
    };

    animationRef.current = requestAnimationFrame(animationLoop);
  };

  // Place active bet action
  const handlePlaceBet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (betAmount <= 0) {
      alert('Bet amount must be greater than zero.');
      return;
    }

    if (user.balance < betAmount) {
      alert('Insufficient virtual Paisa balance. Claim achievements or daily rewards!');
      return;
    }

    // Check if flight is already active
    if (gameState !== 'idle') {
      alert('Flight is already in progress. Please place your bet in the next countdown session!');
      return;
    }

    // Deduct balance and initialize local active bet object
    const updatedUser = { ...user, balance: user.balance - betAmount };
    saveUser(updatedUser);

    const isAutoVal = isAutoEnabled && !isNaN(parseFloat(autoCashoutValue));

    const newBet: Bet = {
      id: `mybet-${Date.now()}`,
      username: user.username,
      amount: betAmount,
      timestamp: Date.now(),
      isAuto: isAutoVal
    };

    setActiveBet(newBet);
    
    // Add user's bet to the scrolling list
    setRoundBets(prev => [newBet, ...prev]);

    // Track achievement
    unlockAchievement('first-flight');
    if (betAmount >= 1000) {
      unlockAchievement('high-roller');
    }
  };

  // Trigger Cashout action
  const triggerCashout = (forcedMultiplier?: number) => {
    if (!user || !activeBet || activeBet.cashoutMultiplier) return;

    const finalMultiplier = forcedMultiplier || currentMultRef.current;
    const wonAmount = Math.round(activeBet.amount * finalMultiplier);

    // Audio sound for winnings
    audio.playCashout();

    // Credit balance
    const updatedUser = { ...user, balance: user.balance + wonAmount };
    saveUser(updatedUser);

    // Update state inside list
    setActiveBet(prev => prev ? { ...prev, cashoutMultiplier: finalMultiplier, wonAmount } : null);
    setRoundBets(prev => 
      prev.map(b => b.username === user.username ? { ...b, cashoutMultiplier: finalMultiplier, wonAmount } : b)
    );

    // Leaderboard updates
    updateLeaderboardEntry(user.username, finalMultiplier, wonAmount);

    // Achievements checking
    if (finalMultiplier >= 2.0) {
      unlockAchievement('lucky-cashout');
    }
    if (finalMultiplier >= 3.0) {
      unlockAchievement('milestone');
    }
    if (updatedUser.balance >= 10000) {
      unlockAchievement('master');
    }

    alert(`🏆 CASHOUT SUCCESSFUL! Won ₹${wonAmount.toLocaleString()} at ${finalMultiplier.toFixed(2)}x!`);
  };

  // Unlock achievement state helper
  const unlockAchievement = (id: string) => {
    setAchievements(prev => 
      prev.map(a => {
        if (a.id === id && !a.isUnlocked) {
          return { ...a, isUnlocked: true, unlockedAt: new Date().toISOString() };
        }
        return a;
      })
    );
  };

  // Claim unlocked achievement bonus paisa
  const handleClaimAchievementReward = (id: string, reward: number) => {
    if (!user) return;
    const updated = { ...user, balance: user.balance + reward };
    saveUser(updated);

    // Remove reward button by resetting unlock state to claim state
    setAchievements(prev => 
      prev.map(a => a.id === id ? { ...a, isUnlocked: false, description: `${a.description} (Reward Claimed)` } : a)
    );
    audio.playCashout();
    alert(`₹${reward} Achievement Bonus successfully credited to your wallet!`);
  };

  // Sync update leaderboard values
  const updateLeaderboardEntry = (username: string, maxMult: number, winAmt: number) => {
    setLeaderboard(prev => {
      const exists = prev.find(l => l.username === username);
      if (exists) {
        return prev.map(l => l.username === username ? {
          ...l,
          maxMultiplier: Math.max(l.maxMultiplier, maxMult),
          totalWon: l.totalWon + winAmt
        } : l);
      } else {
        return [...prev, {
          username,
          avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80',
          maxMultiplier: maxMult,
          totalWon: winAmt
        }];
      }
    });
  };

  // Admin adjustments
  const handleToggleUserStatus = (email: string) => {
    setAllUsers(prev => prev.map(u => {
      if (u.email === email) {
        const nextSuspended = !u.isSuspended;
        if (nextSuspended && user?.email === email) {
          // Log out if suspending self
          handleLogout();
        }
        return { ...u, isSuspended: nextSuspended };
      }
      return u;
    }));
  };

  const handleAddAnnouncement = (msg: string, type: 'info' | 'warning' | 'success') => {
    const newAnn: Announcement = {
      id: `ann-${Date.now()}`,
      message: msg,
      type,
      timestamp: Date.now()
    };
    setAnnouncements(prev => [newAnn, ...prev]);
  };

  const handleDeleteAnnouncement = (id: string) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('rehan_aviator_current_user');
  };

  // Start initial game round on sign-in
  useEffect(() => {
    if (user && gameState === 'idle') {
      startNextRoundCountdown();
    }
  }, [user]);

  // If maintenance mode is active on admin settings
  if (isMaintenance) {
    return (
      <div id="maintenance-mode-container" className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-amber-600/10 border-2 border-amber-500 flex items-center justify-center text-amber-500 text-3xl mb-4 animate-bounce">
          ⚠️
        </div>
        <h1 className="text-2xl font-black uppercase tracking-widest text-white">REHAN AVIATOR</h1>
        <p className="text-amber-500 text-xs font-bold uppercase tracking-wider mt-1">System Under Scheduled Maintenance</p>
        <p className="text-zinc-500 text-sm max-w-md mt-4 leading-relaxed">
          The flight simulator systems are currently receiving an administrative diagnostic update. Normal air traffic and virtual paisa betting will resume shortly. Thank you for your patience!
        </p>
        <div className="mt-8 text-[11px] text-zinc-600 space-y-1">
          <p>Created by: @REHAN_BHAI</p>
          <p>Official Telegram: @REHAN_BHAI</p>
        </div>
      </div>
    );
  }

  // Age Gate / Legal Modal blockage check
  if (!legalAccepted) {
    return <LegalModal onAccept={handleLegalAccept} />;
  }

  // Authentication barrier Check
  if (!user) {
    return (
      <AuthScreen 
        onLoginSuccess={handleLoginSuccess} 
        allUsers={allUsers} 
        onRegisterUser={handleRegisterUser} 
      />
    );
  }

  // Render open Admin Panel screen
  if (isAdminOpen) {
    return (
      <AdminPanel
        onClose={() => setIsAdminOpen(false)}
        users={allUsers}
        gameHistory={gameHistory}
        announcements={announcements}
        transactions={transactions}
        upiSettings={upiSettings}
        onToggleUserStatus={handleToggleUserStatus}
        onAddAnnouncement={handleAddAnnouncement}
        onDeleteAnnouncement={handleDeleteAnnouncement}
        isMaintenance={isMaintenance}
        onToggleMaintenance={() => setIsMaintenance(!isMaintenance)}
        onApproveTransaction={handleApproveTransaction}
        onRejectTransaction={handleRejectTransaction}
        onAdjustUserBalance={handleAdjustUserBalance}
        onUpdateUpiSettings={handleUpdateUpiSettings}
      />
    );
  }

  return (
    <div id="main-aviator-app" className="min-h-screen bg-[#0d0e12] text-zinc-200 font-sans pb-12">
      
      {/* Dynamic Scrolling Global Broadcast Banner */}
      {announcements.length > 0 && (
        <div id="scrolling-ticker" className="bg-gradient-to-r from-red-950 via-[#15171e] to-red-950 border-b border-white/5 text-xs py-2 px-4 overflow-hidden relative flex items-center">
          <div className="animate-marquee whitespace-nowrap flex gap-12 font-bold text-zinc-300">
            {announcements.map((ann, idx) => (
              <span key={ann.id} className="inline-flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${
                  ann.type === 'success' ? 'bg-green-500' : ann.type === 'warning' ? 'bg-amber-500' : 'bg-red-500'
                }`} />
                {ann.message}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Main Top Header Navigation */}
      <header id="header-nav" className="bg-[#111318] border-b border-white/5 px-4 py-3.5 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo with interactive refresh click */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.location.reload()}>
            <span className="w-8 h-8 rounded bg-red-600 text-white font-black text-lg flex items-center justify-center tracking-widest animate-pulse">
              ✈
            </span>
            <div>
              <h1 className="text-sm font-black text-white tracking-widest uppercase flex items-center gap-1.5">
                REHAN <span className="text-red-500">AVIATOR</span>
              </h1>
              <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Premium Flight Simulator</p>
            </div>
          </div>

          {/* Previous Rounds Small Indicator Badges */}
          <div id="prev-rounds-badges" className="hidden md:flex items-center gap-1.5 overflow-x-auto max-w-md bg-[#0d0e12] p-1 rounded-lg border border-white/5 px-2.5">
            <span className="text-[9px] uppercase tracking-wider text-zinc-500 font-bold mr-1">Rounds:</span>
            {gameHistory.slice(0, 8).map((r, idx) => (
              <span
                key={idx}
                className={`px-2 py-0.5 rounded text-[10px] font-black ${
                  r.multiplier >= 2.0 
                    ? 'bg-green-950/30 text-green-400 border border-green-900/30' 
                    : r.multiplier >= 1.2 
                    ? 'bg-blue-950/30 text-blue-400 border border-blue-900/30'
                    : 'bg-red-950/30 text-red-400 border border-red-900/30'
                }`}
              >
                {r.multiplier.toFixed(2)}x
              </span>
            ))}
          </div>

          {/* Right corner controls (Balance, Mute, Profile, Admin) */}
          <div className="flex items-center gap-3">
            
            {/* Balance & Deposit/Withdraw Quick Actions */}
            <div className="flex items-center gap-1.5">
              {/* Balance Card */}
              <div className="bg-[#0d0e12] px-3 py-1.5 rounded-lg border border-white/5 flex flex-col items-end min-w-[90px]">
                <span className="text-[8px] text-amber-500 font-black uppercase tracking-widest">Virtual Paisa</span>
                <p className="text-xs sm:text-sm font-black text-white">₹{user.balance.toLocaleString()}</p>
              </div>

              {/* Deposit Quick Button */}
              <button
                onClick={() => setIsDepositOpen(true)}
                className="px-2.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider rounded-lg flex items-center gap-1 shadow-md shadow-emerald-600/15 border border-emerald-500/20 cursor-pointer transition-all"
                title="Add Balance (Deposit)"
              >
                <Plus className="w-3.5 h-3.5 font-bold" /> <span className="hidden sm:inline">Deposit</span>
              </button>

              {/* Withdraw Quick Button */}
              <button
                onClick={() => setIsWithdrawOpen(true)}
                className="px-2.5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-black uppercase tracking-wider rounded-lg flex items-center gap-1 shadow-md shadow-amber-600/15 border border-amber-500/20 cursor-pointer transition-all"
                title="Withdraw Balance"
              >
                <Minus className="w-3.5 h-3.5 font-bold" /> <span className="hidden sm:inline">Withdraw</span>
              </button>
            </div>

            {/* Mute button */}
            <button
              id="mute-toggle-btn"
              onClick={toggleMute}
              className="p-2 rounded bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all border border-white/5"
              title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Profile Pill */}
            <div className="flex items-center gap-2 bg-white/5 p-1 pr-3 rounded-full border border-white/10">
              <img src={user.avatar} alt="avatar" className="w-6.5 h-6.5 rounded-full object-cover border border-white/10" />
              <div className="text-left hidden sm:block">
                <p className="text-[10px] font-bold text-white max-w-[80px] truncate">{user.username}</p>
              </div>
            </div>

            {/* Admin trigger button if matching username */}
            {user.username === 'REHAN_BHAI' && (
              <button
                id="admin-dashboard-trigger"
                onClick={() => setIsAdminOpen(true)}
                className="px-3 py-1.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white text-[10px] font-black uppercase tracking-wider rounded border border-red-500/20 transition-all"
              >
                👑 Control
              </button>
            )}

            {/* Logout */}
            <button
              id="header-logout-btn"
              onClick={handleLogout}
              className="text-xs font-semibold text-zinc-500 hover:text-zinc-300 ml-1"
            >
              Exit
            </button>

          </div>

        </div>
      </header>

      {/* Main Core Layout */}
      <main id="dashboard-layout" className="max-w-7xl mx-auto px-4 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Flight Screen Container column (7 Columns grid size) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Main Interactive Aircraft Flight Canvas */}
          <CanvasScene
            multiplier={currentMultiplier}
            gameState={gameState}
            planeOffset={planeOffset}
            trailPoints={trailPoints}
          />

          {/* Countdown Overlap Notification Box */}
          {countdown > 0 && (
            <div id="countdown-banner" className="p-4 bg-red-950/10 border border-white/5 rounded-xl flex items-center justify-between text-xs font-bold text-white tracking-wide animate-pulse">
              <span className="flex items-center gap-2 uppercase">
                <Compass className="w-5 h-5 text-red-500" /> Next Plane Engine Starting Sequence
              </span>
              <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-black">
                {countdown}s
              </span>
            </div>
          )}

          {/* Interactive Dual Betting Pad Console */}
          <div id="betting-console" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Bet Controller Box */}
            <div className="bg-[#111318] border border-white/5 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-white">Flight Betting Pad</span>
                <span className="text-[9px] text-zinc-500 uppercase font-black">Demo system</span>
              </div>

              <form onSubmit={handlePlaceBet} className="space-y-4">
                
                {/* Amount selectors */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Bet Amount (₹)</label>
                  <div className="flex items-center gap-2 bg-[#0d0e12] p-2 rounded-xl border border-white/5">
                    <button
                      id="bet-minus-btn"
                      type="button"
                      onClick={() => setBetAmount(prev => Math.max(50, prev - 50))}
                      className="p-1.5 rounded bg-[#111318] text-zinc-400 hover:text-white"
                    >
                      <Compass className="hidden" />
                      <Minus className="w-4 h-4" />
                    </button>
                    
                    <input
                      id="bet-amount-input"
                      type="number"
                      value={betAmount}
                      onChange={(e) => setBetAmount(Math.max(50, parseInt(e.target.value) || 0))}
                      className="flex-1 bg-transparent text-center text-sm font-black text-white focus:outline-none"
                    />

                    <button
                      id="bet-plus-btn"
                      type="button"
                      onClick={() => setBetAmount(prev => prev + 50)}
                      className="p-1.5 rounded bg-[#111318] text-zinc-400 hover:text-white"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Quick select buttons */}
                <div className="grid grid-cols-4 gap-2">
                  {[50, 100, 200, 500].map((val) => (
                    <button
                      id={`quick-bet-btn-${val}`}
                      type="button"
                      key={val}
                      onClick={() => setBetAmount(val)}
                      className="py-1 bg-[#0d0e12] hover:bg-[#15171e] text-[10px] font-black text-zinc-400 rounded border border-white/5"
                    >
                      ₹{val}
                    </button>
                  ))}
                </div>

                {/* Auto cashout selectors */}
                <div className="space-y-1.5 pt-2 border-t border-white/5">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Auto Cashout</label>
                    <input
                      id="toggle-auto-cashout"
                      type="checkbox"
                      checked={isAutoEnabled}
                      onChange={(e) => setIsAutoEnabled(e.target.checked)}
                      className="w-4 h-4 accent-red-600 rounded bg-[#0d0e12] border-white/5"
                    />
                  </div>

                  {isAutoEnabled && (
                    <div className="flex items-center gap-2 bg-[#0d0e12] p-2 rounded-xl border border-white/5">
                      <span className="text-zinc-500 text-xs font-bold pl-2">Multiplier:</span>
                      <input
                        id="auto-cashout-multiplier-input"
                        type="text"
                        value={autoCashoutValue}
                        onChange={(e) => setAutoCashoutValue(e.target.value)}
                        placeholder="2.0"
                        className="flex-1 bg-transparent text-right pr-2 text-sm font-black text-white focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* Green Bet / Orange Cashout Actions Button */}
                {activeBet ? (
                  activeBet.cashoutMultiplier ? (
                    <div className="w-full py-3 bg-[#0d0e12] text-zinc-400 text-center font-black text-xs uppercase rounded-xl border border-white/5">
                      Cashed out ₹{activeBet.wonAmount?.toLocaleString()}!
                    </div>
                  ) : (
                    <button
                      id="cashout-action-trigger"
                      type="button"
                      disabled={gameState !== 'flying' && gameState !== 'takeoff'}
                      onClick={() => triggerCashout()}
                      className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-zinc-950 font-black text-sm uppercase rounded-xl shadow-lg shadow-amber-500/20 transition-all flex flex-col items-center justify-center disabled:opacity-40"
                    >
                      <span>CASHOUT</span>
                      <span className="text-[10px] font-bold">Payout: ₹{Math.round(activeBet.amount * currentMultiplier).toLocaleString()}</span>
                    </button>
                  )
                ) : (
                  <button
                    id="bet-submit-action"
                    type="submit"
                    disabled={gameState !== 'idle'}
                    className="w-full py-3.5 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-black text-sm uppercase rounded-xl shadow-lg shadow-red-600/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                  >
                    <PlayCircle className="w-4 h-4" /> Place Demo Bet
                  </button>
                )}

              </form>
            </div>

            {/* Quick reference tips and Referral Bonus widget */}
            <div className="bg-[#111318] border border-white/5 rounded-2xl p-5 flex flex-col justify-between">
              
              <div className="space-y-3.5">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-amber-600/10 text-amber-500 rounded text-[9px] font-black uppercase tracking-widest border border-amber-900/30">
                  <Star className="w-3 h-3 animate-pulse" /> Provably Fair Rules
                </span>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  REHAN AVIATOR employs client-side cryptographical hashes to secure random flight crash timings. The crash point results are calculated before each takeoff sequence, making any external server-side injection impossible.
                </p>
                <div className="p-3 bg-[#0d0e12] rounded-lg border border-white/5 flex items-center justify-between">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase">Next Seed:</span>
                  <span className="text-[10px] text-zinc-400 font-mono select-all truncate max-w-[130px]">{nextSeed}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 mt-4 flex items-center justify-between gap-4">
                <button
                  id="claim-daily-reward-btn"
                  disabled={dailyClaimed}
                  onClick={claimDailyReward}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-zinc-300 disabled:text-zinc-600 text-[10px] font-black uppercase tracking-wider rounded border border-white/5 transition-all flex items-center justify-center gap-1"
                >
                  <Gift className="w-3.5 h-3.5 text-amber-500" /> Daily ₹250
                </button>
                <button
                  id="referral-modal-trigger"
                  onClick={() => setActiveReferralModal(true)}
                  className="flex-1 py-2 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white text-[10px] font-black uppercase tracking-wider rounded border border-red-500/20 transition-all flex items-center justify-center gap-1"
                >
                  <Users className="w-3.5 h-3.5" /> Refer Pilot
                </button>
              </div>

            </div>

          </div>

          {/* Active Round Other Pilots Bets Feed */}
          <div id="live-bets-scrolling" className="bg-[#111318] border border-white/5 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-white">Live Pilot Bets ({roundBets.length})</span>
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-ping" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-48 overflow-y-auto">
              {roundBets.map((b) => (
                <div key={b.id} className="p-2.5 bg-[#0d0e12]/50 border border-white/5 rounded-lg flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-zinc-500">✈</span>
                    <span className="text-zinc-300 font-sans font-semibold">{b.username}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-zinc-500">₹{b.amount}</span>
                    {b.cashoutMultiplier ? (
                      <span className="text-green-500 font-bold bg-green-500/10 px-1.5 py-0.5 rounded text-[10px]">
                        +{b.cashoutMultiplier.toFixed(2)}x (₹{b.wonAmount})
                      </span>
                    ) : (
                      <span className="text-zinc-600 italic text-[10px]">Flying...</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Columns Widgets Sidebar column (4 Columns size) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Global Top Rankings Leaderboard */}
          <Leaderboard entries={leaderboard} currentUserUsername={user.username} />

          {/* User Achievements & claimed progress list */}
          <Achievements achievements={achievements} onClaimReward={handleClaimAchievementReward} />

          {/* Info Widget */}
          <div className="bg-[#111318]/60 border border-white/5 rounded-xl p-4 text-xs space-y-2.5 text-zinc-400">
            <h4 className="font-black text-white uppercase tracking-wider text-[10px]">Official Developer Information</h4>
            <p>REHAN AVIATOR is crafted, run, and deployed as a premium sandboxed application.</p>
            <div className="pt-2 border-t border-white/5 flex flex-col gap-1.5 text-[10px]">
              <p>Developer Telegram: <a href="https://t.me/REHAN_BHAI" target="_blank" rel="noopener noreferrer" className="text-red-500 font-bold hover:underline">@REHAN_BHAI</a></p>
              <p>Telegram Channel: <a href="https://t.me/REHAN_BHAI" target="_blank" rel="noopener noreferrer" className="text-red-500 font-bold hover:underline">@REHAN_BHAI</a></p>
            </div>
          </div>

        </div>

      </main>

      {/* Refer Friend Modal overlay widget */}
      {activeReferralModal && (
        <div id="referral-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-[#111318] border border-white/5 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h3 className="text-sm font-black uppercase text-white">Pilot Referral System</h3>
              <button onClick={() => setActiveReferralModal(false)} className="text-zinc-500 hover:text-white font-bold">✕</button>
            </div>
            
            <p className="text-xs text-zinc-400 leading-relaxed">
              Dispatch a virtual invite request using your pilot handle. If a player signs up with your username as reference, they start with ₹1,500 Virtual Paisa and you receive a ₹300 bonus!
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const name = (e.target as any).friendName.value;
                inviteFriend(name);
                (e.target as any).reset();
                setActiveReferralModal(false);
              }}
              className="space-y-3"
            >
              <input
                id="referral-friend-name"
                name="friendName"
                type="text"
                required
                placeholder="Enter pilot name or email"
                className="w-full bg-[#0d0e12] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-red-500"
              />

              <button
                id="submit-invite-btn"
                type="submit"
                className="w-full py-2 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase rounded transition-all"
              >
                Send Pilot Invite
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Deposit Modal with Bank of Baroda QR Code */}
      {isDepositOpen && (
        <div id="deposit-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md bg-[#111318] border border-white/5 rounded-2xl p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h3 className="text-sm font-black uppercase text-white tracking-wider">Deposit Virtual Paisa</h3>
              <button 
                onClick={() => {
                  setIsDepositOpen(false);
                  setDepRef('');
                }} 
                className="text-zinc-500 hover:text-white font-bold transition-colors"
              >
                ✕
              </button>
            </div>

            {/* UPI QR Code Replica Component */}
            <UPIQRCode 
              upiId={upiSettings.upiId} 
              bankName={upiSettings.bankName} 
              qrImageUrl={upiSettings.qrImageUrl} 
            />

            <div className="space-y-3 pt-2">
              <div className="bg-[#0d0e12] p-3 rounded-xl border border-white/5 text-[11px] text-zinc-400 space-y-1.5 leading-relaxed">
                <p className="text-white font-bold uppercase text-[10px] text-amber-500">How to load balance:</p>
                <p>1. Open PhonePe, Paytm, GPay, or any UPI app on your phone.</p>
                <p>2. Scan the QR code displayed above or view UPI details to transfer funds.</p>
                <p>3. Submit the deposit amount and 12-digit UPI Transaction Ref No below for review.</p>
              </div>

              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsedAmt = parseFloat(depAmount);
                  if (isNaN(parsedAmt) || parsedAmt <= 0) {
                    alert("Please enter a valid positive deposit amount.");
                    return;
                  }
                  if (!depRef.trim()) {
                    alert("Please enter your UPI transaction reference number.");
                    return;
                  }

                  const newTx: TransactionRequest = {
                    id: `tx-${Date.now()}`,
                    username: user.username,
                    type: 'deposit',
                    amount: parsedAmt,
                    status: 'pending',
                    timestamp: Date.now(),
                    transactionId: depRef.trim()
                  };

                  saveTransactions([newTx, ...transactions]);
                  setIsDepositOpen(false);
                  setDepRef('');
                  alert(`₹${parsedAmt} deposit request submitted successfully! Admin @REHAN_BHAI will verify the Ref No: ${depRef} and approve your balance shortly.`);
                }}
                className="space-y-3.5"
              >
                {/* Quick select presets */}
                <div>
                  <label className="block text-[10px] uppercase text-zinc-500 font-bold mb-1">Quick Select Amount</label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {['200', '500', '1000', '5000', '10000'].map((val) => (
                      <button
                        type="button"
                        key={val}
                        onClick={() => setDepAmount(val)}
                        className={`py-1 text-xs font-bold rounded border transition-all ${
                          depAmount === val 
                            ? 'bg-emerald-600 border-emerald-500 text-white' 
                            : 'bg-white/5 border-white/5 text-zinc-400 hover:text-white'
                        }`}
                      >
                        ₹{parseInt(val).toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Amount input */}
                <div>
                  <label className="block text-[10px] uppercase text-zinc-500 font-bold mb-1">Deposit Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={depAmount}
                    onChange={(e) => setDepAmount(e.target.value)}
                    placeholder="Enter deposit amount"
                    min="1"
                    className="w-full bg-[#0d0e12] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-bold"
                  />
                </div>

                {/* Ref no input */}
                <div>
                  <label className="block text-[10px] uppercase text-zinc-500 font-bold mb-1">UPI Ref No / Transaction ID (12-Digit)</label>
                  <input
                    type="text"
                    required
                    value={depRef}
                    onChange={(e) => setDepRef(e.target.value)}
                    placeholder="e.g. 123456789012"
                    className="w-full bg-[#0d0e12] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono tracking-widest"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase rounded-lg shadow-lg shadow-emerald-600/10 transition-all cursor-pointer"
                >
                  Submit Deposit for Approval
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Withdrawal Request Modal */}
      {isWithdrawOpen && (
        <div id="withdraw-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-[#111318] border border-white/5 rounded-2xl p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h3 className="text-sm font-black uppercase text-white tracking-wider">Withdraw Virtual Paisa</h3>
              <button 
                onClick={() => {
                  setIsWithdrawOpen(false);
                  setWitUpi('');
                }} 
                className="text-zinc-500 hover:text-white font-bold transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="bg-[#0d0e12] p-3 rounded-xl border border-white/5 text-[11px] text-zinc-400 space-y-1.5 leading-relaxed">
              <p className="text-white font-bold uppercase text-[10px] text-amber-500 font-black">Withdrawal Rules:</p>
              <p>• Minimum withdrawal: ₹100 Virtual Paisa.</p>
              <p>• Requested amount is placed on hold and deducted from your balance immediately.</p>
              <p>• Admin @REHAN_BHAI reviews and transfers the funds to your UPI ID.</p>
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                const parsedAmt = parseFloat(witAmount);
                if (isNaN(parsedAmt) || parsedAmt < 100) {
                  alert("Minimum withdrawal is ₹100.");
                  return;
                }
                if (parsedAmt > user.balance) {
                  alert(`Insufficient balance! Your current balance is ₹${user.balance.toLocaleString()}.`);
                  return;
                }
                if (!witUpi.trim()) {
                  alert("Please enter a destination UPI ID.");
                  return;
                }

                // Append pending withdrawal transaction
                const newTx: TransactionRequest = {
                  id: `tx-${Date.now()}`,
                  username: user.username,
                  type: 'withdrawal',
                  amount: parsedAmt,
                  status: 'pending',
                  timestamp: Date.now(),
                  upiId: witUpi.trim()
                };

                saveTransactions([newTx, ...transactions]);

                // Deduct balance immediately as hold
                const updatedUser = { ...user, balance: user.balance - parsedAmt };
                saveUser(updatedUser);

                setIsWithdrawOpen(false);
                setWitUpi('');
                alert(`₹${parsedAmt} withdrawal request submitted successfully! Funds have been placed on temporary hold. Admin will credit UPI ID: ${witUpi.trim()} shortly.`);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-[10px] uppercase text-zinc-500 font-bold mb-1 flex justify-between">
                  <span>Withdrawal Amount (₹)</span>
                  <span className="text-zinc-600">Available: ₹{user.balance.toLocaleString()}</span>
                </label>
                <input
                  type="number"
                  required
                  value={witAmount}
                  onChange={(e) => setWitAmount(e.target.value)}
                  placeholder="Enter amount"
                  min="100"
                  max={user.balance}
                  className="w-full bg-[#0d0e12] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-bold"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-zinc-500 font-bold mb-1">Your Destination UPI ID</label>
                <input
                  type="text"
                  required
                  value={witUpi}
                  onChange={(e) => setWitUpi(e.target.value)}
                  placeholder="e.g. pilotname@ybl"
                  className="w-full bg-[#0d0e12] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={user.balance < 100}
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 disabled:bg-zinc-800 disabled:text-zinc-600 font-black text-xs uppercase rounded-lg shadow-lg shadow-amber-600/10 transition-all cursor-pointer"
              >
                {user.balance >= 100 ? 'Submit Withdrawal' : 'Insufficient Balance (Min ₹100)'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Aesthetic humbler system signature */}
      <footer className="text-center mt-12 text-[10px] text-zinc-600 space-y-1">
        <p>REHAN AVIATOR © 2026</p>
        <p>Constructed by REHAN_BHAI. All rights reserved.</p>
      </footer>

    </div>
  );
}
