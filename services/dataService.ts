
import { Tournament, TournamentStatus, Participant, PaymentStatus, WithdrawalRequest, DepositRequest, RewardState, Task, RedemptionRecord } from '../types';

const STORAGE_KEY = 'profire_tournaments_v1';
const WITHDRAWAL_KEY = 'profire_withdrawals_v1';
const DEPOSIT_KEY = 'profire_deposits_v1';
const REWARD_KEY = 'profire_rewards_v1';
const TASK_KEY = 'profire_tasks_v1';
const REDEMPTION_KEY = 'profire_redemptions_v1';

// Initial Mock Data
const initialTournaments: Tournament[] = [
  {
    id: '1',
    title: 'Monday Madness - Solo',
    description: 'High stakes solo battle in Bermuda. No teaming allowed. Hackers will be banned instantly.',
    map: 'Bermuda',
    mode: 'Solo',
    entryFee: 20,
    prizePool: 25, 
    maxSlots: 48,
    filledSlots: 12,
    schedule: '2023-10-27 18:00',
    status: TournamentStatus.OPEN,
    participants: []
  },
  {
    id: '2',
    title: 'Squad Rush Hour',
    description: 'Bring your best squad. Purgatory map. Full rush gameplay.',
    map: 'Purgatory',
    mode: 'Squad',
    entryFee: 50,
    prizePool: 180,
    maxSlots: 12,
    filledSlots: 8,
    schedule: '2023-10-28 20:00',
    status: TournamentStatus.OPEN,
    participants: []
  }
];

export const getTournaments = (): Tournament[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialTournaments));
    return initialTournaments;
  }
  return JSON.parse(stored);
};

export const saveTournament = (tournament: Tournament): void => {
  const tournaments = getTournaments();
  const index = tournaments.findIndex(t => t.id === tournament.id);
  if (index >= 0) {
    tournaments[index] = tournament;
  } else {
    tournaments.push(tournament);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tournaments));
};

export const getUserBalance = (ign: string): number => {
  const tournaments = getTournaments();
  const withdrawals = getWithdrawals();
  const deposits = getDeposits();
  
  // 1. Calculate Total Verified Deposits
  let totalDeposited = 0;
  deposits.forEach(d => {
    if (d.ign.toLowerCase() === ign.toLowerCase() && d.status === 'VERIFIED') {
      totalDeposited += d.amount;
    }
  });

  // 2. Calculate Total Winnings
  let totalWinnings = 0;
  tournaments.forEach(t => {
    t.participants.forEach(p => {
      if (p.inGameName.toLowerCase() === ign.toLowerCase() && p.isWinner) {
        totalWinnings += t.prizePool;
      }
    });
  });

  // 3. Calculate Entry Fees Spent
  // We subtract the entry fee for every tournament the user has joined (and not been rejected from)
  let totalEntryFees = 0;
  tournaments.forEach(t => {
    const participant = t.participants.find(p => p.inGameName.toLowerCase() === ign.toLowerCase());
    if (participant && participant.paymentStatus !== PaymentStatus.REJECTED) {
      totalEntryFees += t.entryFee;
    }
  });

  // 4. Calculate Total Withdrawals (Pending and Paid count against balance to lock funds)
  let totalWithdrawn = 0;
  withdrawals.forEach(w => {
    if (w.ign.toLowerCase() === ign.toLowerCase() && w.status !== 'REJECTED') {
      totalWithdrawn += w.amount;
    }
  });

  // Balance = (Deposits + Winnings) - (Entry Fees + Withdrawals)
  return (totalDeposited + totalWinnings) - (totalEntryFees + totalWithdrawn);
};

export const joinTournament = (tournamentId: string, inGameName: string, utr: string = 'WALLET_PAY'): boolean => {
  const tournaments = getTournaments();
  const tournamentIndex = tournaments.findIndex(t => t.id === tournamentId);
  
  if (tournamentIndex === -1) return false;
  
  const tournament = tournaments[tournamentIndex];
  
  // Check Slots
  if (tournament.filledSlots >= tournament.maxSlots) return false;

  // Check if already joined
  if (tournament.participants.some(p => p.inGameName.toLowerCase() === inGameName.toLowerCase())) {
      return false; 
  }

  // Check Balance
  const currentBalance = getUserBalance(inGameName);
  if (currentBalance < tournament.entryFee) {
      return false; // Insufficient funds
  }

  const newParticipant: Participant = {
    id: Date.now().toString(),
    inGameName,
    utr, // 'WALLET_PAY' or similar since we deduct from balance logic
    paymentStatus: PaymentStatus.VERIFIED,
    joinedAt: new Date().toISOString(),
    isWinner: false
  };

  tournament.participants.push(newParticipant);
  tournament.filledSlots += 1;
  
  tournaments[tournamentIndex] = tournament;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tournaments));
  return true;
};

export const updatePaymentStatus = (tournamentId: string, participantId: string, status: PaymentStatus): void => {
  const tournaments = getTournaments();
  const tIndex = tournaments.findIndex(t => t.id === tournamentId);
  if (tIndex === -1) return;

  const pIndex = tournaments[tIndex].participants.findIndex(p => p.id === participantId);
  if (pIndex === -1) return;

  const oldStatus = tournaments[tIndex].participants[pIndex].paymentStatus;
  tournaments[tIndex].participants[pIndex].paymentStatus = status;

  if (oldStatus !== PaymentStatus.VERIFIED && status === PaymentStatus.VERIFIED) {
    tournaments[tIndex].filledSlots += 1;
  } else if (oldStatus === PaymentStatus.VERIFIED && status !== PaymentStatus.VERIFIED) {
    tournaments[tIndex].filledSlots -= 1;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(tournaments));
};

export const updateRoomDetails = (tournamentId: string, roomId: string, roomPass: string): void => {
  const tournaments = getTournaments();
  const index = tournaments.findIndex(t => t.id === tournamentId);
  if (index >= 0) {
    tournaments[index].roomId = roomId;
    tournaments[index].roomPass = roomPass;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tournaments));
  }
};

export const deleteTournament = (id: string): void => {
  const tournaments = getTournaments();
  const filtered = tournaments.filter(t => t.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

// --- WINNER & WALLET LOGIC ---

export const setTournamentWinner = (tournamentId: string, participantId: string): void => {
  const tournaments = getTournaments();
  const tIndex = tournaments.findIndex(t => t.id === tournamentId);
  if (tIndex === -1) return;

  // Toggle winner status (simple implementation: only 1 winner usually, but allow toggle)
  const pIndex = tournaments[tIndex].participants.findIndex(p => p.id === participantId);
  if (pIndex === -1) return;

  const currentStatus = !!tournaments[tIndex].participants[pIndex].isWinner;
  tournaments[tIndex].participants[pIndex].isWinner = !currentStatus;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(tournaments));
};

export const getWithdrawals = (): WithdrawalRequest[] => {
  const stored = localStorage.getItem(WITHDRAWAL_KEY);
  if (!stored) return [];
  return JSON.parse(stored);
};

export const saveWithdrawal = (request: WithdrawalRequest): void => {
  const withdrawals = getWithdrawals();
  withdrawals.push(request);
  localStorage.setItem(WITHDRAWAL_KEY, JSON.stringify(withdrawals));
};

export const updateWithdrawalStatus = (id: string, status: 'PAID' | 'REJECTED'): void => {
  const withdrawals = getWithdrawals();
  const index = withdrawals.findIndex(w => w.id === id);
  if (index >= 0) {
    withdrawals[index].status = status;
    localStorage.setItem(WITHDRAWAL_KEY, JSON.stringify(withdrawals));
  }
};

// --- DEPOSIT LOGIC ---

export const getDeposits = (): DepositRequest[] => {
  const stored = localStorage.getItem(DEPOSIT_KEY);
  if (!stored) return [];
  return JSON.parse(stored);
};

export const saveDeposit = (request: DepositRequest): void => {
  const deposits = getDeposits();
  deposits.push(request);
  localStorage.setItem(DEPOSIT_KEY, JSON.stringify(deposits));
};

export const updateDepositStatus = (id: string, status: 'VERIFIED' | 'REJECTED'): void => {
  const deposits = getDeposits();
  const index = deposits.findIndex(d => d.id === id);
  if (index >= 0) {
    deposits[index].status = status;
    localStorage.setItem(DEPOSIT_KEY, JSON.stringify(deposits));
  }
};

// --- COINS & REWARDS LOGIC ---

const getRewardStates = (): RewardState[] => {
  const stored = localStorage.getItem(REWARD_KEY);
  if (!stored) return [];
  return JSON.parse(stored);
};

const saveRewardState = (state: RewardState) => {
  const states = getRewardStates();
  const index = states.findIndex(s => s.ign.toLowerCase() === state.ign.toLowerCase());
  if (index >= 0) {
    states[index] = state;
  } else {
    states.push(state);
  }
  localStorage.setItem(REWARD_KEY, JSON.stringify(states));
};

export const getUserRewards = (ign: string): RewardState => {
  const states = getRewardStates();
  const state = states.find(s => s.ign.toLowerCase() === ign.toLowerCase());
  if (state) {
      // Ensure redeemedCount exists for legacy data
      if (typeof state.redeemedCount === 'undefined') state.redeemedCount = 0;
      return state;
  }
  return {
    ign,
    coins: 0,
    redeemedCount: 0,
    lastSpin: null,
    lastAirdrop: null,
    completedTasks: []
  };
};

export const updateCoins = (ign: string, amount: number) => {
  const state = getUserRewards(ign);
  state.coins += amount;
  saveRewardState(state);
  return state.coins;
};

// ADMIN FUNCTION: Add coins manually
export const adminAddCoins = (ign: string, amount: number) => {
    const state = getUserRewards(ign);
    state.coins += amount;
    saveRewardState(state);
    return state.coins;
};

export const getRedemptions = (ign?: string): RedemptionRecord[] => {
    const stored = localStorage.getItem(REDEMPTION_KEY);
    const all = stored ? JSON.parse(stored) : [];
    if (ign) return all.filter((r: RedemptionRecord) => r.ign.toLowerCase() === ign.toLowerCase());
    return all;
};

export const processRedemption = (ign: string, cost: number, itemName: string): { success: boolean, code?: string } => {
    const state = getUserRewards(ign);
    
    // First time free logic
    let finalCost = cost;
    if (state.redeemedCount === 0) {
        finalCost = 0;
    }

    if (state.coins < finalCost) {
        return { success: false };
    }

    state.coins -= finalCost;
    state.redeemedCount += 1;
    saveRewardState(state);

    // Generate mock code
    const mockCode = `PLAY-${Math.random().toString(36).substring(2, 7).toUpperCase()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    
    // Save Record
    const record: RedemptionRecord = {
        id: Date.now().toString(),
        ign,
        cost: finalCost,
        code: mockCode,
        itemName,
        timestamp: new Date().toISOString()
    };
    const all = getRedemptions();
    all.push(record);
    localStorage.setItem(REDEMPTION_KEY, JSON.stringify(all));

    return { success: true, code: mockCode };
};

export const recordSpin = (ign: string) => {
  const state = getUserRewards(ign);
  state.lastSpin = new Date().toISOString();
  saveRewardState(state);
};

export const recordAirdrop = (ign: string) => {
  const state = getUserRewards(ign);
  state.lastAirdrop = new Date().toISOString();
  saveRewardState(state);
};

// --- TASK MANAGEMENT (Updated for Admin) ---

const initialTasks: Task[] = [
    { id: '1', title: 'Daily Login Bonus', reward: 5, type: 'DAILY' },
    { id: '2', title: 'Watch Promo Video', reward: 15, type: 'DAILY', link: 'https://youtube.com' },
    { id: '3', title: 'Join a Tournament', reward: 20, type: 'ONE_TIME' },
];

// If ign is provided, checks completion status. If not, returns raw tasks (for admin).
export const getTasks = (ign?: string): Task[] => {
  const stored = localStorage.getItem(TASK_KEY);
  let tasks: Task[] = stored ? JSON.parse(stored) : initialTasks;
  
  if (!stored) {
    // Initial persist
    localStorage.setItem(TASK_KEY, JSON.stringify(initialTasks));
  }

  // If we just want the list (admin view)
  if (!ign) return tasks;

  // If user view, map completion status
  const state = getUserRewards(ign);
  const today = new Date().toISOString().split('T')[0];

  return tasks.map(t => {
    let isCompleted = false;
    if (t.type === 'DAILY') {
      isCompleted = state.completedTasks.some(ct => ct.taskId === t.id && ct.date === today);
    } else {
      isCompleted = state.completedTasks.some(ct => ct.taskId === t.id);
    }
    return { ...t, isCompleted };
  });
};

export const saveTask = (task: Task) => {
    const stored = localStorage.getItem(TASK_KEY);
    let tasks: Task[] = stored ? JSON.parse(stored) : initialTasks;
    
    const idx = tasks.findIndex(t => t.id === task.id);
    if(idx >= 0) {
        tasks[idx] = task;
    } else {
        tasks.push(task);
    }
    localStorage.setItem(TASK_KEY, JSON.stringify(tasks));
};

export const deleteTask = (id: string) => {
    const stored = localStorage.getItem(TASK_KEY);
    let tasks: Task[] = stored ? JSON.parse(stored) : initialTasks;
    tasks = tasks.filter(t => t.id !== id);
    localStorage.setItem(TASK_KEY, JSON.stringify(tasks));
};

export const completeTask = (ign: string, taskId: string) => {
  const state = getUserRewards(ign);
  const today = new Date().toISOString().split('T')[0];
  const task = getTasks(ign).find(t => t.id === taskId);
  
  if (!task || task.isCompleted) return false;

  state.coins += task.reward;
  state.completedTasks.push({ taskId, date: today });
  saveRewardState(state);
  return true;
};
