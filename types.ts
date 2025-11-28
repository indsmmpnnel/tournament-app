
export enum TournamentStatus {
  OPEN = 'OPEN',
  FULL = 'FULL',
  COMPLETED = 'COMPLETED'
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED'
}

export interface Participant {
  id: string;
  inGameName: string;
  utr: string; // UPI Transaction ID
  paymentStatus: PaymentStatus;
  joinedAt: string;
  isWinner?: boolean; // Updated: Track if user won
}

export interface Tournament {
  id: string;
  title: string;
  description: string;
  bannerUrl?: string;
  map: string;
  mode: string;
  entryFee: number;
  prizePool: number;
  maxSlots: number;
  filledSlots: number;
  schedule: string;
  status: TournamentStatus;
  participants: Participant[];
  roomId?: string;
  roomPass?: string;
}

export interface WithdrawalRequest {
  id: string;
  ign: string;
  upiId: string;
  amount: number;
  status: 'PENDING' | 'PAID' | 'REJECTED';
  timestamp: string;
}

export interface DepositRequest {
  id: string;
  ign: string;
  amount: number;
  utr: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  timestamp: string;
}

export interface RedemptionRecord {
  id: string;
  ign: string;
  cost: number;
  code: string;
  itemName: string;
  timestamp: string;
}

export interface User {
  username: string;
  isAdmin: boolean;
}

// --- REWARDS & COINS ---

export interface Task {
  id: string;
  title: string;
  reward: number; // in coins
  type: 'DAILY' | 'ONE_TIME';
  link?: string; // Optional URL for the task
  isCompleted?: boolean;
}

export interface RewardState {
  ign: string;
  coins: number;
  redeemedCount: number; // Track number of redemptions
  lastSpin: string | null; // ISO Date
  lastAirdrop: string | null; // ISO Date
  completedTasks: { taskId: string, date: string }[]; // Date is usually YYYY-MM-DD for daily tasks
}