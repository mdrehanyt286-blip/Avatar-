/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  email: string;
  username: string;
  avatar: string;
  balance: number; // Demo/Virtual Paisa only
  registeredAt: string;
  isSuspended: boolean;
  referredBy?: string;
  referralCount: number;
}

export interface GameRound {
  id: string;
  timestamp: number;
  multiplier: number;
  hash: string; // Provably fair SHA-256 hash
}

export interface Bet {
  id: string;
  username: string;
  amount: number;
  cashoutMultiplier?: number;
  wonAmount?: number;
  timestamp: number;
  isAuto: boolean;
}

export interface LeaderboardEntry {
  username: string;
  avatar: string;
  maxMultiplier: number;
  totalWon: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  isUnlocked: boolean;
  unlockedAt?: string;
}

export interface Announcement {
  id: string;
  message: string;
  type: 'info' | 'warning' | 'success';
  timestamp: number;
}

export interface TransactionRequest {
  id: string;
  username: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: number;
  upiId?: string; // For withdrawals
  transactionId?: string; // For deposits (UPI reference number)
}

