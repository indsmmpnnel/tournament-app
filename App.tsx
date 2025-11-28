
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter as Router, Routes, Route, Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Tournament, TournamentStatus, PaymentStatus, Participant, WithdrawalRequest, DepositRequest, Task, RedemptionRecord } from './types';
import { 
  getTournaments, joinTournament, saveTournament, updatePaymentStatus, deleteTournament, updateRoomDetails,
  getUserBalance, saveWithdrawal, getWithdrawals, updateWithdrawalStatus, setTournamentWinner,
  getDeposits, saveDeposit, updateDepositStatus,
  getUserRewards, updateCoins, recordSpin, recordAirdrop, getTasks, completeTask, saveTask, deleteTask,
  processRedemption, adminAddCoins, getRedemptions
} from './services/dataService';

// --- ICONS ---
const Icons = {
    Home: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" /></svg>,
    User: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg>,
    Trophy: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 4.75v-4.75a2.25 2.25 0 0 0-2.25-2.25h-2.25a2.25 2.25 0 0 0-2.25 2.25v4.75m10.5-3.125c.621 0 1.125.504 1.125 1.125v2.25c0 .621-.504 1.125-1.125 1.125a1.125 1.125 0 0 1-1.125-1.125v-2.25c0-.621.504-1.125 1.125-1.125ZM5.25 15.625c.621 0 1.125.504 1.125 1.125v2.25c0 .621-.504 1.125-1.125 1.125a1.125 1.125 0 0 1-1.125-1.125v-2.25c0-.621.504-1.125 1.125-1.125Z" /></svg>,
    Game: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.631 8.41m5.96 5.96a14.926 14.926 0 0 1-5.841 2.58m-.119-8.54a6 6 0 0 0-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 0 0-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 0 1-2.448-2.448 14.9 14.9 0 0 1 .06-.312m-2.24 2.39a4.493 4.493 0 0 0-1.757 4.306 4.493 4.493 0 0 0 4.306-1.758M16.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" /></svg>,
    Wallet: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3" /></svg>,
    Diamond: () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" /></svg>,
    Gift: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 0 1-1.5 1.5H4.5a1.5 1.5 0 0 1-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 1 0 9.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1 1 14.625 7.5H12m0 0V21m-8.625-9.75h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" /></svg>,
    Clock: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>,
    LockOpen: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 1 1 9 0v3.75M3.75 21.75h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H3.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" /></svg>,
    Fire: () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path fillRule="evenodd" d="M12.963 2.286a.75.75 0 0 0-1.071-.136 9.742 9.742 0 0 0-3.539 6.177 7.547 7.547 0 0 1-1.705-1.715.75.75 0 0 0-1.152-.082A9 9 0 1 0 15.68 4.534a7.46 7.46 0 0 1-2.717-2.248ZM15.75 14.25a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" clipRule="evenodd" /></svg>,
    LockClosed: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>,
    Pencil: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" /></svg>,
    Dashboard: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" /></svg>,
    Plus: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>,
    Trash: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>,
    Bank: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0 0 12 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75Z" /></svg>,
    Photo: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" /></svg>,
    Check: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>,
    Link: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" /></svg>,
    Cart: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" /></svg>
};

// --- GLOBAL CONSTANTS ---
const UPI_ID = "6265656110@fam";

// --- UTILITIES ---

// --- COMPONENTS ---

const MatchTimer = ({ tournament, onComplete }: { tournament: Tournament, onComplete: () => void }) => {
    const [timeLeft, setTimeLeft] = useState<string>('');
    const [status, setStatus] = useState<'UPCOMING' | 'LIVE' | 'ENDED'>('UPCOMING');

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date().getTime();
            const start = new Date(tournament.schedule).getTime();
            const end = start + (10 * 60 * 1000); 

            if (tournament.status === TournamentStatus.COMPLETED) {
                setStatus('ENDED');
                setTimeLeft('Ended');
                clearInterval(interval);
                return;
            }

            if (now < start) {
                setStatus('UPCOMING');
                const diff = start - now;
                const h = Math.floor(diff / 3600000);
                const m = Math.floor((diff % 3600000) / 60000);
                const s = Math.floor((diff % 60000) / 1000);
                setTimeLeft(`${h}h ${m}m ${s}s`);
            } else if (now >= start && now < end) {
                setStatus('LIVE');
                const diff = end - now;
                const m = Math.floor((diff % 3600000) / 60000);
                const s = Math.floor((diff % 60000) / 1000);
                setTimeLeft(`${m}m ${s}s`);
            } else {
                if (status !== 'ENDED') {
                    // Beep removed
                    setStatus('ENDED');
                    setTimeLeft('Match Ended');
                    onComplete(); 
                }
                clearInterval(interval);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [tournament.schedule, tournament.status, status, onComplete]);

    return (
        <div className={`flex items-center gap-1 font-mono font-bold text-sm ${
            status === 'LIVE' ? 'text-red-500 animate-pulse' : 
            status === 'ENDED' ? 'text-gray-500' : 'text-amber-500'
        }`}>
            <Icons.Clock />
            {timeLeft}
        </div>
    );
};

const LoadingOverlay = ({ message }: { message: string }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md">
        <div className="text-center">
             <div className="relative w-24 h-24 mx-auto mb-6">
                <div className="absolute inset-0 border-4 border-indigo-900 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <Icons.Game />
                </div>
             </div>
             <h2 className="text-2xl font-black text-white tracking-widest uppercase animate-pulse">{message}</h2>
             <p className="mt-2 text-gray-400 text-sm font-medium">Do not close the app</p>
        </div>
    </div>
);

// ... (SpinWheel, AirDrop reused)

const SpinWheel = ({ onWin, ign }: { onWin: (amount: number) => void, ign: string }) => {
    const [isSpinning, setIsSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [cooldown, setCooldown] = useState(0);

    useEffect(() => {
        const rewards = getUserRewards(ign);
        if (rewards.lastSpin) {
            const last = new Date(rewards.lastSpin).getTime();
            const now = new Date().getTime();
            const diff = now - last;
            if (diff < 86400000) {
                setCooldown(86400000 - diff);
            }
        }
    }, [ign]);

    useEffect(() => {
        if (cooldown > 0) {
            const timer = setInterval(() => {
                setCooldown(prev => Math.max(0, prev - 1000));
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [cooldown]);

    const handleSpin = () => {
        if (isSpinning || cooldown > 0) return;
        setIsSpinning(true);
        recordSpin(ign);
        setCooldown(86400000); 

        const minSpins = 5; 
        const randomDeg = Math.floor(Math.random() * 360);
        const totalDeg = minSpins * 360 + randomDeg;
        
        setRotation(prev => prev + totalDeg);

        setTimeout(() => {
            setIsSpinning(false);
            const rewards = [10, 50, 2, 100, 20, 5];
            const won = rewards[Math.floor(Math.random() * rewards.length)];
            onWin(won);
        }, 5000); 
    };

    const formatTime = (ms: number) => {
        const h = Math.floor(ms / 3600000);
        const m = Math.floor((ms % 3600000) / 60000);
        return `${h}h ${m}m`;
    };

    return (
        <div className="flex flex-col items-center p-6 bg-[#1A1C25] rounded-3xl border border-white/5 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <h3 className="text-xl font-bold text-white mb-6 relative z-10 neon-text">Daily Spin</h3>
            <div className="relative w-64 h-64 mb-8 z-10">
                <div className="absolute inset-0 rounded-full border-[6px] border-[#1A1C25] shadow-2xl z-20 pointer-events-none"></div>
                <div 
                    className="w-full h-full rounded-full border-4 border-indigo-500 transition-transform duration-[5000ms] ease-[cubic-bezier(0.25,0.1,0.25,1)] shadow-[0_0_30px_rgba(99,102,241,0.4)]"
                    style={{ 
                        transform: `rotate(${rotation}deg)`,
                        background: 'conic-gradient(#6366f1 0deg 60deg, #ec4899 60deg 120deg, #8b5cf6 120deg 180deg, #f59e0b 180deg 240deg, #10b981 240deg 300deg, #3b82f6 300deg 360deg)'
                    }}
                >
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-16 h-16 bg-[#1A1C25] rounded-full flex items-center justify-center border-4 border-white/10">
                             <span className="text-xs font-bold text-gray-400">WIN</span>
                        </div>
                    </div>
                </div>
                <div className="absolute top-0 left-1/2 -ml-3 w-6 h-10 bg-white z-30 clip-path-polygon-down shadow-lg" style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}></div>
            </div>
            <button 
                onClick={handleSpin} 
                disabled={isSpinning || cooldown > 0}
                className={`relative z-10 w-full py-3 rounded-2xl font-bold text-white transition-all transform active:scale-95 ${isSpinning || cooldown > 0 ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:shadow-[0_0_20px_rgba(99,102,241,0.5)]'}`}
            >
                {isSpinning ? 'Spinning...' : cooldown > 0 ? `Wait ${formatTime(cooldown)}` : 'SPIN NOW'}
            </button>
        </div>
    );
};

const AirDrop = ({ onClaim, ign }: { onClaim: () => void, ign: string }) => {
    const [cooldown, setCooldown] = useState(0);

    useEffect(() => {
        const rewards = getUserRewards(ign);
        if (rewards.lastAirdrop) {
            const last = new Date(rewards.lastAirdrop).getTime();
            const now = new Date().getTime();
            const diff = now - last;
            if (diff < 21600000) {
                setCooldown(21600000 - diff);
            }
        }
    }, [ign]);

    useEffect(() => {
        if (cooldown > 0) {
            const timer = setInterval(() => {
                setCooldown(prev => Math.max(0, prev - 1000));
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [cooldown]);

    const handleClaim = () => {
        if (cooldown > 0) return;
        recordAirdrop(ign);
        setCooldown(21600000);
        onClaim();
    };

    const formatTime = (ms: number) => {
        const h = Math.floor(ms / 3600000);
        const m = Math.floor((ms % 3600000) / 60000);
        return `${h}h ${m}m`;
    };

    return (
        <div className="bg-[#1A1C25] p-6 rounded-3xl border border-white/5 relative overflow-hidden">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        Air Drop <Icons.Gift />
                    </h3>
                    <p className="text-xs text-gray-400">Restocks every 6 hours</p>
                </div>
                <div className={`p-3 rounded-2xl ${cooldown > 0 ? 'bg-gray-800 text-gray-500' : 'bg-pink-500/20 text-pink-500 animate-pulse'}`}>
                    <Icons.Gift />
                </div>
            </div>
            
            <button 
                onClick={handleClaim}
                disabled={cooldown > 0}
                className={`w-full py-3 rounded-2xl font-bold text-white transition-all transform active:scale-95 ${cooldown > 0 ? 'bg-gray-700' : 'bg-gradient-to-r from-pink-600 to-rose-600 shadow-[0_0_15px_rgba(236,72,153,0.4)]'}`}
            >
                {cooldown > 0 ? `Opening in ${formatTime(cooldown)}` : 'CLAIM LOOT (2 💎)'}
            </button>
        </div>
    );
};

const RedeemShop = ({ ign, onRedeem }: { ign: string, onRedeem: () => void }) => {
    const [rewards, setRewards] = useState(getUserRewards(ign));
    const [redeemCode, setRedeemCode] = useState<string | null>(null);

    useEffect(() => {
        setRewards(getUserRewards(ign));
    }, [ign, redeemCode]);

    const handleRedeem = (cost: number, itemName: string) => {
        const result = processRedemption(ign, cost, itemName);
        if (result.success && result.code) {
            setRedeemCode(result.code);
            onRedeem();
        } else {
            alert("Insufficient Coins!");
        }
    };

    const isFree = rewards.redeemedCount === 0;

    return (
        <div className="bg-[#1A1C25] p-6 rounded-3xl border border-white/5 mt-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Icons.Cart /> Redeem Store
            </h3>

            {redeemCode && (
                <div className="mb-4 bg-green-500/20 border border-green-500/50 p-4 rounded-xl text-center">
                    <p className="text-green-400 text-xs font-bold uppercase">Redeem Code Successful</p>
                    <p className="text-white font-mono font-black text-xl mt-1 tracking-widest">{redeemCode}</p>
                    <button onClick={() => setRedeemCode(null)} className="mt-2 text-xs text-gray-400 underline">Close</button>
                </div>
            )}

            <div className="grid grid-cols-2 gap-4">
                {/* 1000 Coin Item */}
                <div className="bg-[#0F1014] p-4 rounded-2xl border border-white/5 flex flex-col items-center">
                    <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center mb-2">
                        <Icons.Gift />
                    </div>
                    <p className="font-bold text-sm text-center">₹10 Code</p>
                    <div className="flex items-center gap-1 my-2">
                        {isFree ? (
                            <>
                                <span className="text-xs text-gray-500 line-through">1000</span>
                                <span className="text-sm font-bold text-green-400">FREE</span>
                            </>
                        ) : (
                             <span className="text-sm font-bold text-cyan-400">1000 💎</span>
                        )}
                    </div>
                    <button 
                        onClick={() => handleRedeem(1000, '₹10 Code')}
                        className={`w-full py-2 rounded-xl text-xs font-bold ${isFree ? 'bg-green-600 text-black' : 'bg-indigo-600 text-white'}`}
                    >
                        {isFree ? 'CLAIM FREE' : 'REDEEM'}
                    </button>
                </div>

                {/* 2000 Coin Item */}
                <div className="bg-[#0F1014] p-4 rounded-2xl border border-white/5 flex flex-col items-center">
                    <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center mb-2">
                        <Icons.Gift />
                    </div>
                    <p className="font-bold text-sm text-center">₹20 Code</p>
                    <div className="flex items-center gap-1 my-2">
                         <span className="text-sm font-bold text-cyan-400">2000 💎</span>
                    </div>
                    <button 
                         onClick={() => handleRedeem(2000, '₹20 Code')}
                         className="w-full bg-purple-600 text-white py-2 rounded-xl text-xs font-bold"
                    >
                        REDEEM
                    </button>
                </div>
            </div>
        </div>
    );
};

const TaskList = ({ ign, onTaskComplete }: { ign: string, onTaskComplete: () => void }) => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [pendingLinks, setPendingLinks] = useState<{ [key: string]: boolean }>({});

    useEffect(() => {
        setTasks(getTasks(ign));
    }, [ign]);

    const handleLinkClick = (taskId: string, link: string) => {
        window.open(link, '_blank');
        // Enable claim button after 5 seconds
        setTimeout(() => {
            setPendingLinks(prev => ({ ...prev, [taskId]: true }));
        }, 5000);
    };

    const handleComplete = (taskId: string) => {
        const success = completeTask(ign, taskId);
        if (success) {
            setTasks(getTasks(ign)); 
            onTaskComplete();
            setPendingLinks(prev => {
                const newState = {...prev};
                delete newState[taskId];
                return newState;
            });
        }
    };

    return (
        <div className="bg-[#1A1C25] p-6 rounded-3xl border border-white/5">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Icons.Trophy /> Daily Missions
            </h3>
            <div className="space-y-3">
                {tasks.map(t => {
                    const canClaim = !t.link || pendingLinks[t.id];
                    return (
                        <div key={t.id} className="flex justify-between items-center bg-[#0F1014] p-4 rounded-2xl border border-white/5">
                            <div>
                                <p className="text-white text-sm font-semibold">{t.title}</p>
                                <p className="text-xs text-indigo-400 flex items-center gap-1 mt-1">
                                    +{t.reward} <span className="text-cyan-400"><Icons.Diamond /></span>
                                </p>
                            </div>
                            
                            {t.link && !t.isCompleted && !pendingLinks[t.id] ? (
                                <button 
                                    onClick={() => handleLinkClick(t.id, t.link!)}
                                    className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-500 flex items-center gap-1"
                                >
                                    <Icons.Link /> Start
                                </button>
                            ) : (
                                <button 
                                    onClick={() => handleComplete(t.id)}
                                    disabled={t.isCompleted || (t.link && !pendingLinks[t.id])}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${t.isCompleted ? 'bg-green-500/10 text-green-500' : 'bg-indigo-600 text-white hover:bg-indigo-500'}`}
                                >
                                    {t.isCompleted ? 'Done' : 'Claim'}
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// ... (Navbar, BottomNav, AdminLogin reused)

const Navbar = () => {
  const userIgn = localStorage.getItem('userIgn');
  const [coinBalance, setCoinBalance] = useState(0);

  useEffect(() => {
    if(userIgn) {
        setCoinBalance(getUserRewards(userIgn).coins);
    }
    const interval = setInterval(() => {
        if(userIgn) {
            setCoinBalance(getUserRewards(userIgn).coins);
        }
    }, 3000);
    return () => clearInterval(interval);
  }, [userIgn]);
  
  return (
    <>
        {/* Desktop Nav */}
        <nav className="hidden md:block glass sticky top-0 z-40 border-b border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
              <Link to="/" className="flex items-center gap-2">
                <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-2 rounded-xl">
                    <Icons.Trophy />
                </div>
                <span className="font-black text-2xl tracking-tighter text-white">
                    IND <span className="text-indigo-500">TOURNAMENT</span>
                </span>
              </Link>
              <div className="flex items-center gap-6">
                <Link to="/" className="text-gray-300 hover:text-white font-medium transition-colors">Home</Link>
                <Link to="/profile" className="text-gray-300 hover:text-white font-medium transition-colors">Profile</Link>
                
                {userIgn ? (
                    <div className="flex items-center gap-3 bg-[#0F1014] pl-4 pr-1 py-1 rounded-full border border-white/10">
                        <span className="text-sm font-bold text-cyan-400 flex items-center gap-1">
                            {coinBalance} <span className="w-4 h-4"><Icons.Diamond /></span>
                        </span>
                        <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-xs font-bold">
                            {userIgn.charAt(0).toUpperCase()}
                        </div>
                    </div>
                ) : (
                    <Link to="/profile" className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-full font-bold text-sm transition-colors">
                        Login
                    </Link>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* Mobile Top Bar */}
        <nav className="md:hidden glass sticky top-0 z-40 px-4 h-16 flex items-center justify-between border-b border-white/5">
             <Link to="/" className="flex items-center gap-2">
                <span className="font-black text-xl tracking-tighter text-white">
                    IND <span className="text-indigo-500">TOURNAMENT</span>
                </span>
             </Link>
             {userIgn && (
                 <div className="bg-[#0F1014]/50 px-3 py-1 rounded-full border border-white/10 flex items-center gap-2">
                    <span className="text-xs font-bold text-cyan-400 flex items-center gap-1">
                        {coinBalance} <span className="w-3 h-3"><Icons.Diamond /></span>
                    </span>
                 </div>
             )}
        </nav>
    </>
  );
};

const BottomNav = () => {
    const location = useLocation();
    const isActive = (path: string) => location.pathname === path;

    return (
        <div className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-white/5 pb-safe z-50">
            <div className="flex justify-around items-center h-16">
                <Link to="/" className={`flex flex-col items-center gap-1 ${isActive('/') ? 'text-indigo-500' : 'text-gray-500'}`}>
                    <Icons.Home />
                    <span className="text-[10px] font-medium">Home</span>
                </Link>
                <Link to="/profile" className={`flex flex-col items-center gap-1 ${isActive('/profile') ? 'text-indigo-500' : 'text-gray-500'}`}>
                    <Icons.User />
                    <span className="text-[10px] font-medium">Profile</span>
                </Link>
            </div>
        </div>
    );
}

const UserLogin = ({ onLogin }: { onLogin: (ign: string) => void }) => {
    const [input, setInput] = useState('');
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(input.trim().length > 0) {
            onLogin(input.trim());
        }
    };
    return (
        <div className="flex flex-col items-center justify-center p-8 min-h-[50vh]">
            <div className="bg-[#1A1C25] p-6 rounded-3xl border border-white/5 w-full max-w-sm text-center">
                <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white">
                    <Icons.User />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">Gamer Login</h2>
                <p className="text-gray-400 text-sm mb-6">Enter your Free Fire IGN to continue</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Enter IGN (e.g. ProKiller)"
                        className="w-full bg-[#0F1014] text-white p-4 rounded-xl border border-white/10 focus:border-indigo-500 outline-none"
                        required
                    />
                    <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-500 transition-colors">
                        Start Playing
                    </button>
                </form>
            </div>
        </div>
    );
};

const AdminLogin = () => {
    const [pass, setPass] = useState('');
    const navigate = useNavigate();

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (pass === '1123') {
            sessionStorage.setItem('isAdmin', 'true');
            // Adding a small delay to ensure session is set before redirect
            setTimeout(() => navigate('/admin/dashboard'), 100);
        } else {
            alert("Invalid Password");
        }
    };

    return (
        <div className="min-h-screen bg-[#0F1014] flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#1A1C25] p-8 rounded-3xl border border-white/5">
                <div className="text-center mb-8">
                     <div className="inline-block p-4 rounded-2xl bg-indigo-500/20 mb-4">
                        <Icons.LockClosed />
                     </div>
                     <h2 className="text-2xl font-black text-white">Admin Access</h2>
                </div>
                <form onSubmit={handleLogin} className="space-y-4">
                    <input 
                        type="password" 
                        className="w-full bg-[#0F1014] text-white p-4 rounded-xl border border-white/10 focus:border-indigo-500 outline-none transition-all"
                        placeholder="Enter Passcode"
                        value={pass}
                        onChange={(e) => setPass(e.target.value)}
                    />
                    <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-500 transition-colors">
                        Unlock Panel
                    </button>
                </form>
            </div>
        </div>
    );
};

// ... AdminDashboard same as before but need to make sure imported correctly

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [isAdmin, setIsAdmin] = useState(false);
    const [activeTab, setActiveTab] = useState<'matches' | 'wallet' | 'tasks'>('matches');
    
    // Data
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
    const [deposits, setDeposits] = useState<DepositRequest[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    
    // Admin Coin Add State
    const [coinIgn, setCoinIgn] = useState('');
    const [coinAmount, setCoinAmount] = useState('');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    
    // Editing Tournament State
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState({
        title: '', description: '', map: 'Bermuda', mode: 'Solo',
        entryFee: 20, prizePool: 25, schedule: '', maxSlots: 48, bannerUrl: ''
    });

    // New Task State
    const [taskForm, setTaskForm] = useState({ title: '', reward: 5, type: 'DAILY' as 'DAILY' | 'ONE_TIME', link: '' });

    useEffect(() => {
        const adminSession = sessionStorage.getItem('isAdmin');
        if (adminSession !== 'true') {
            navigate('/admin');
        } else {
            setIsAdmin(true);
            refreshData();
        }
    }, [navigate]);

    const refreshData = () => {
        setTournaments(getTournaments());
        setWithdrawals(getWithdrawals());
        setDeposits(getDeposits());
        setTasks(getTasks()); // Get raw tasks without ign
    };

    const handleCreateOrUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        const newTournament: Tournament = {
            id: editingId || Date.now().toString(),
            ...form,
            filledSlots: editingId ? tournaments.find(t => t.id === editingId)?.filledSlots || 0 : 0,
            status: editingId ? tournaments.find(t => t.id === editingId)?.status || TournamentStatus.OPEN : TournamentStatus.OPEN,
            participants: editingId ? tournaments.find(t => t.id === editingId)?.participants || [] : []
        };
        saveTournament(newTournament);
        setEditingId(null);
        setIsModalOpen(false);
        setForm({ title: '', description: '', map: 'Bermuda', mode: 'Solo', entryFee: 20, prizePool: 25, schedule: '', maxSlots: 48, bannerUrl: '' });
        refreshData();
    };

    const handleEditClick = (t: Tournament) => {
        setEditingId(t.id);
        setForm({
            title: t.title,
            description: t.description,
            map: t.map,
            mode: t.mode,
            entryFee: t.entryFee,
            prizePool: t.prizePool,
            schedule: t.schedule,
            maxSlots: t.maxSlots,
            bannerUrl: t.bannerUrl || ''
        });
        setIsModalOpen(true);
    };

    const handleDelete = (id: string) => {
        if(window.confirm("Delete this tournament?")) {
            deleteTournament(id);
            refreshData();
        }
    };

    const handleWinnerToggle = (tId: string, pId: string) => {
        setTournamentWinner(tId, pId);
        refreshData();
    };

    const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setForm(prev => ({ ...prev, bannerUrl: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    // Task Handlers
    const handleTaskSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newTask: Task = {
            id: Date.now().toString(),
            title: taskForm.title,
            reward: Number(taskForm.reward),
            type: taskForm.type,
            link: taskForm.link || undefined
        };
        saveTask(newTask);
        setIsTaskModalOpen(false);
        setTaskForm({ title: '', reward: 5, type: 'DAILY', link: '' });
        refreshData();
    };

    const handleTaskDelete = (id: string) => {
        deleteTask(id);
        refreshData();
    };
    
    // Coin Admin
    const handleAddCoins = (e: React.FormEvent) => {
        e.preventDefault();
        if (!coinIgn || !coinAmount) return;
        adminAddCoins(coinIgn, Number(coinAmount));
        alert(`Added ${coinAmount} coins to ${coinIgn}`);
        setCoinIgn('');
        setCoinAmount('');
    };

    if (!isAdmin) return null;

    return (
        <div className="min-h-screen bg-[#0F1014] text-white pb-20">
            {/* Header */}
            <div className="glass sticky top-0 z-40 p-4 border-b border-white/5 flex justify-between items-center">
                <h1 className="text-xl font-black">Admin Panel</h1>
                <button onClick={() => { sessionStorage.removeItem('isAdmin'); navigate('/'); }} className="text-sm text-red-400 font-bold">Logout</button>
            </div>

            {/* Tabs */}
            <div className="flex p-4 gap-4 overflow-x-auto">
                {['matches', 'wallet', 'tasks'].map(tab => (
                    <button 
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={`px-6 py-2 rounded-full font-bold capitalize whitespace-nowrap ${activeTab === tab ? 'bg-indigo-600 text-white' : 'bg-[#1A1C25] text-gray-400'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="p-4 max-w-7xl mx-auto">
                {/* MATCHES TAB */}
                {activeTab === 'matches' && (
                    <div>
                         <button 
                            onClick={() => { setEditingId(null); setIsModalOpen(true); }}
                            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 p-4 rounded-2xl font-bold mb-6 flex items-center justify-center gap-2"
                        >
                            <Icons.Plus /> Create New Match
                        </button>

                        <div className="grid gap-4">
                            {tournaments.map(t => (
                                <div key={t.id} className="bg-[#1A1C25] p-4 rounded-2xl border border-white/5">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-bold text-lg">{t.title}</h3>
                                            <p className="text-xs text-gray-400">{new Date(t.schedule).toLocaleString()}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => handleEditClick(t)} className="p-2 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500/20">
                                                <Icons.Pencil />
                                            </button>
                                            <button onClick={() => handleDelete(t.id)} className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20">
                                                <Icons.Trash />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Participants Toggle */}
                                    <details className="bg-[#0F1014] rounded-xl overflow-hidden">
                                        <summary className="p-3 text-sm font-bold cursor-pointer hover:bg-white/5 flex justify-between">
                                            <span>Participants ({t.participants.length}/{t.maxSlots})</span>
                                            <span className="text-indigo-400">View</span>
                                        </summary>
                                        <div className="p-3 max-h-60 overflow-y-auto">
                                            {t.participants.map(p => (
                                                <div key={p.id} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                                                    <div>
                                                        <p className="font-bold text-sm">{p.inGameName}</p>
                                                        <p className="text-[10px] text-gray-500">{p.id}</p>
                                                    </div>
                                                    <button 
                                                        onClick={() => handleWinnerToggle(t.id, p.id)}
                                                        className={`px-3 py-1 rounded-lg text-xs font-bold ${p.isWinner ? 'bg-yellow-500 text-black' : 'bg-gray-700 text-gray-400'}`}
                                                    >
                                                        {p.isWinner ? 'WINNER 👑' : 'Mark Win'}
                                                    </button>
                                                </div>
                                            ))}
                                            {t.participants.length === 0 && <p className="text-center text-gray-500 text-xs py-2">No players yet.</p>}
                                        </div>
                                    </details>
                                    
                                    <div className="mt-4 pt-4 border-t border-white/5">
                                        <MatchTimer tournament={t} onComplete={() => refreshData()} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* TASKS TAB */}
                {activeTab === 'tasks' && (
                    <div>
                        <button 
                            onClick={() => setIsTaskModalOpen(true)}
                            className="w-full bg-indigo-600 p-4 rounded-2xl font-bold mb-6 flex items-center justify-center gap-2"
                        >
                            <Icons.Plus /> Add New Task
                        </button>
                        <div className="space-y-4">
                            {tasks.map(task => (
                                <div key={task.id} className="bg-[#1A1C25] p-4 rounded-2xl flex justify-between items-center">
                                    <div>
                                        <p className="font-bold">{task.title}</p>
                                        <p className="text-xs text-gray-400 flex items-center gap-1">
                                            Reward: {task.reward} <Icons.Diamond /> | Type: {task.type}
                                        </p>
                                        {task.link && <p className="text-xs text-blue-400 mt-1 truncate max-w-xs">{task.link}</p>}
                                    </div>
                                    <button onClick={() => handleTaskDelete(task.id)} className="text-red-500 p-2 hover:bg-red-500/10 rounded-lg">
                                        <Icons.Trash />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* WALLET TAB */}
                {activeTab === 'wallet' && (
                    <div className="space-y-8">
                        {/* COIN MANAGER */}
                        <div className="bg-[#1A1C25] p-6 rounded-3xl border border-white/5">
                            <h3 className="text-lg font-bold mb-4 text-cyan-400">User Coin Manager</h3>
                            <form onSubmit={handleAddCoins} className="flex gap-2">
                                <input 
                                    placeholder="IGN (Username)" 
                                    value={coinIgn} 
                                    onChange={e => setCoinIgn(e.target.value)}
                                    className="flex-1 bg-[#0F1014] p-3 rounded-xl border border-white/10"
                                    required
                                />
                                <input 
                                    type="number" 
                                    placeholder="Coins" 
                                    value={coinAmount} 
                                    onChange={e => setCoinAmount(e.target.value)}
                                    className="w-24 bg-[#0F1014] p-3 rounded-xl border border-white/10"
                                    required
                                />
                                <button type="submit" className="bg-cyan-600 px-4 rounded-xl font-bold">Add</button>
                            </form>
                        </div>

                        <div>
                            <h3 className="text-lg font-bold mb-4 text-indigo-400">Deposits (Verify UTR)</h3>
                            {deposits.map(d => (
                                <div key={d.id} className="bg-[#1A1C25] p-4 rounded-2xl mb-2 flex justify-between items-center">
                                    <div>
                                        <p className="font-bold">{d.ign}</p>
                                        <p className="text-sm text-gray-300">UTR: {d.utr}</p>
                                        <p className="text-xl font-bold text-green-400">+₹{d.amount}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {d.status === 'PENDING' ? (
                                            <>
                                                <button onClick={() => { updateDepositStatus(d.id, 'VERIFIED'); refreshData(); }} className="px-3 py-1 bg-green-500 text-black font-bold rounded">Approve</button>
                                                <button onClick={() => { updateDepositStatus(d.id, 'REJECTED'); refreshData(); }} className="px-3 py-1 bg-red-500 text-white font-bold rounded">Reject</button>
                                            </>
                                        ) : (
                                            <span className="text-gray-500 font-bold text-sm">{d.status}</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {deposits.length === 0 && <p className="text-gray-500">No deposits found.</p>}
                        </div>

                        <div>
                            <h3 className="text-lg font-bold mb-4 text-red-400">Withdrawal Requests</h3>
                            {withdrawals.map(w => (
                                <div key={w.id} className="bg-[#1A1C25] p-4 rounded-2xl mb-2 flex justify-between items-center">
                                    <div>
                                        <p className="font-bold">{w.ign}</p>
                                        <p className="text-sm text-gray-300">{w.upiId}</p>
                                        <p className="text-xl font-bold text-red-400">-₹{w.amount}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {w.status === 'PENDING' ? (
                                            <>
                                                <button onClick={() => { updateWithdrawalStatus(w.id, 'PAID'); refreshData(); }} className="px-3 py-1 bg-green-500 text-black font-bold rounded">Paid</button>
                                                <button onClick={() => { updateWithdrawalStatus(w.id, 'REJECTED'); refreshData(); }} className="px-3 py-1 bg-red-500 text-white font-bold rounded">Reject</button>
                                            </>
                                        ) : (
                                            <span className="text-gray-500 font-bold text-sm">{w.status}</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                             {withdrawals.length === 0 && <p className="text-gray-500">No withdrawals found.</p>}
                        </div>
                    </div>
                )}
            </div>
            
            {/* ... Modal Logic (Already in previous response, keeping it structured) ... */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm overflow-y-auto">
                    <div className="bg-[#1A1C25] w-full max-w-lg rounded-3xl p-6 border border-white/10 my-8">
                        <h2 className="text-2xl font-black mb-6">{editingId ? 'Edit Match' : 'Create Match'}</h2>
                        <form onSubmit={handleCreateOrUpdate} className="space-y-4">
                            {/* Banner Upload */}
                            <div className="relative h-32 bg-black/50 rounded-xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center overflow-hidden group">
                                {form.bannerUrl ? (
                                    <img src={form.bannerUrl} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="text-center text-gray-400">
                                        <Icons.Photo />
                                        <span className="text-xs block mt-2">Tap to upload Banner</span>
                                    </div>
                                )}
                                <input type="file" accept="image/*" onChange={handleBannerUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                            </div>

                            <input placeholder="Tournament Title" required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full bg-[#0F1014] p-3 rounded-xl border border-white/10" />
                            <textarea placeholder="Description" required value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full bg-[#0F1014] p-3 rounded-xl border border-white/10 h-24" />
                            
                            <div className="grid grid-cols-2 gap-4">
                                <select value={form.map} onChange={e => setForm({...form, map: e.target.value})} className="bg-[#0F1014] p-3 rounded-xl border border-white/10 text-white">
                                    <option>Bermuda</option>
                                    <option>Purgatory</option>
                                    <option>Kalahari</option>
                                    <option>Alpine</option>
                                </select>
                                <select value={form.mode} onChange={e => setForm({...form, mode: e.target.value})} className="bg-[#0F1014] p-3 rounded-xl border border-white/10 text-white">
                                    <option>Solo</option>
                                    <option>Duo</option>
                                    <option>Squad</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="text-xs text-gray-500 uppercase font-bold">Entry Fee</label>
                                    <input type="number" required value={form.entryFee} onChange={e => setForm({...form, entryFee: Number(e.target.value)})} className="w-full bg-[#0F1014] p-3 rounded-xl border border-white/10" />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 uppercase font-bold">Prize Pool</label>
                                    <input type="number" required value={form.prizePool} onChange={e => setForm({...form, prizePool: Number(e.target.value)})} className="w-full bg-[#0F1014] p-3 rounded-xl border border-white/10" />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 uppercase font-bold">Slots</label>
                                    <input type="number" required value={form.maxSlots} onChange={e => setForm({...form, maxSlots: Number(e.target.value)})} className="w-full bg-[#0F1014] p-3 rounded-xl border border-white/10" />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-gray-500 uppercase font-bold">Schedule</label>
                                <input type="datetime-local" required value={form.schedule} onChange={e => setForm({...form, schedule: e.target.value})} className="w-full bg-[#0F1014] p-3 rounded-xl border border-white/10 text-white" />
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-gray-700 py-3 rounded-xl font-bold">Cancel</button>
                                <button type="submit" className="flex-1 bg-green-600 py-3 rounded-xl font-bold">{editingId ? 'Update' : 'Publish'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            {/* Create Task Modal - Same */}
            {isTaskModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
                    <div className="bg-[#1A1C25] w-full max-w-sm rounded-3xl p-6 border border-white/10">
                        <h2 className="text-xl font-black mb-4">Add Task</h2>
                        <form onSubmit={handleTaskSubmit} className="space-y-4">
                            <input placeholder="Task Title (e.g. Watch Video)" required value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="w-full bg-[#0F1014] p-3 rounded-xl border border-white/10" />
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-gray-500 uppercase font-bold">Reward (Coins)</label>
                                    <input type="number" required value={taskForm.reward} onChange={e => setTaskForm({...taskForm, reward: Number(e.target.value)})} className="w-full bg-[#0F1014] p-3 rounded-xl border border-white/10" />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 uppercase font-bold">Type</label>
                                    <select value={taskForm.type} onChange={e => setTaskForm({...taskForm, type: e.target.value as any})} className="w-full bg-[#0F1014] p-3 rounded-xl border border-white/10 text-white">
                                        <option value="DAILY">Daily</option>
                                        <option value="ONE_TIME">One Time</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-gray-500 uppercase font-bold">Link (Optional)</label>
                                <input 
                                    placeholder="https://..." 
                                    value={taskForm.link} 
                                    onChange={e => setTaskForm({...taskForm, link: e.target.value})} 
                                    className="w-full bg-[#0F1014] p-3 rounded-xl border border-white/10" 
                                />
                            </div>
                            
                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setIsTaskModalOpen(false)} className="flex-1 bg-gray-700 py-3 rounded-xl font-bold">Cancel</button>
                                <button type="submit" className="flex-1 bg-indigo-600 py-3 rounded-xl font-bold">Add Task</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// ... (Existing Profile, Home, UserLogin components)

const Profile = () => {
    const navigate = useNavigate();
    const [ign, setIgn] = useState(localStorage.getItem('userIgn') || '');
    const [balance, setBalance] = useState(0);
    const [activeTab, setActiveTab] = useState<'matches' | 'wallet' | 'rewards'>('matches');
    const [walletAction, setWalletAction] = useState<'deposit' | 'withdraw'>('deposit');
    const [isLoading, setIsLoading] = useState(false);
    
    // Withdraw State
    const [withdrawAmount, setWithdrawAmount] = useState('');
    const [withdrawUpi, setWithdrawUpi] = useState('');
    
    // Deposit State
    const [depositAmount, setDepositAmount] = useState('');
    const [depositUtr, setDepositUtr] = useState('');

    const [myTournaments, setMyTournaments] = useState<Tournament[]>([]);
    const [transactions, setTransactions] = useState<any[]>([]);

    useEffect(() => {
        if (ign) {
            refreshData();
        }
    }, [ign]);

    const refreshData = () => {
        setBalance(getUserBalance(ign));
        const allTournaments = getTournaments();
        const mine = allTournaments.filter(t => t.participants.some(p => p.inGameName.toLowerCase() === ign.toLowerCase()));
        setMyTournaments(mine);
        
        const allWithdrawals = getWithdrawals();
        const myW = allWithdrawals.filter(w => w.ign.toLowerCase() === ign.toLowerCase());
        
        const allDeposits = getDeposits();
        const myD = allDeposits.filter(d => d.ign.toLowerCase() === ign.toLowerCase());

        const myRedemptions = getRedemptions(ign);

        // Synthetic Transaction Objects for History
        const entries = mine.map(t => ({
            id: `entry-${t.id}`,
            type: 'ENTRY',
            amount: t.entryFee,
            title: `Joined: ${t.title}`,
            timestamp: t.participants.find(p => p.inGameName === ign)?.joinedAt || new Date().toISOString(),
            status: 'COMPLETED'
        }));

        const wins = mine.filter(t => t.participants.find(p => p.inGameName === ign)?.isWinner).map(t => ({
            id: `win-${t.id}`,
            type: 'WIN',
            amount: t.prizePool,
            title: `Won: ${t.title}`,
            timestamp: t.schedule, // Approximation
            status: 'COMPLETED'
        }));

        const normalizedHistory = [
            ...myW.map(w => ({...w, type: 'WITHDRAW', title: 'Withdrawal', status: w.status})),
            ...myD.map(d => ({...d, type: 'DEPOSIT', title: 'Deposit', status: d.status})),
            ...myRedemptions.map(r => ({
                id: r.id, 
                type: 'REDEEM', 
                amount: r.cost, 
                title: `Redeemed: ${r.itemName}`, 
                timestamp: r.timestamp,
                status: 'COMPLETED',
                meta: r.code
            })),
            ...entries,
            ...wins
        ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

        setTransactions(normalizedHistory);
    };

    const handleLogin = (newIgn: string) => {
        localStorage.setItem('userIgn', newIgn);
        setIgn(newIgn);
    };

    const handleLogout = () => {
        localStorage.removeItem('userIgn');
        setIgn('');
        navigate('/');
    };

    const handleWithdraw = (e: React.FormEvent) => {
        e.preventDefault();
        const amount = Number(withdrawAmount);
        if (amount <= 0) return alert("Invalid Amount");
        if (amount > balance) return alert("Insufficient Balance");
        if (!withdrawUpi.includes('@')) return alert("Invalid UPI ID");

        const req: WithdrawalRequest = {
            id: Date.now().toString(),
            ign: ign,
            upiId: withdrawUpi,
            amount: amount,
            status: 'PENDING',
            timestamp: new Date().toISOString()
        };
        saveWithdrawal(req);
        setWithdrawAmount('');
        setWithdrawUpi('');
        alert("Withdrawal Request Sent!");
        refreshData();
    };

    const handleDeposit = (e: React.FormEvent) => {
        e.preventDefault();
        const amount = Number(depositAmount);
        if (amount < 15) return alert("Minimum deposit is ₹15");
        if (depositUtr.length < 10) return alert("Invalid UTR");

        setIsLoading(true);

        setTimeout(() => {
            const req: DepositRequest = {
                id: Date.now().toString(),
                ign: ign,
                amount: amount,
                utr: depositUtr,
                status: 'VERIFIED',
                timestamp: new Date().toISOString()
            };
            saveDeposit(req);
            
            setIsLoading(false);
            setDepositAmount('');
            setDepositUtr('');
            alert(`₹${amount} added successfully!`);
            refreshData();
        }, 3000);
    };

    const handleSpinWin = (amount: number) => {
        updateCoins(ign, amount);
        refreshData();
    };

    const handleAirdropClaim = () => {
        updateCoins(ign, 2);
        refreshData();
    };

    const handleTaskComplete = () => {
        refreshData();
    };

    const handleMatchComplete = (tournament: Tournament) => {
        const updated = { ...tournament, status: TournamentStatus.COMPLETED };
        saveTournament(updated);
        refreshData(); 
    };

    if (!ign) return (
        <div className="min-h-screen bg-[#0F1014] pb-24">
            <Navbar />
            <UserLogin onLogin={handleLogin} />
            <BottomNav />
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0F1014] pb-24">
            <Navbar />
            
            {isLoading && <LoadingOverlay message="Verifying..." />}

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                
                {/* Gamer Profile Header */}
                <div className="bg-gradient-to-r from-[#1A1C25] to-[#14151B] p-6 rounded-3xl border border-white/5 mb-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                    
                    <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 p-1">
                             <div className="w-full h-full bg-[#0F1014] rounded-full flex items-center justify-center text-3xl font-black text-white">
                                {ign.charAt(0).toUpperCase()}
                             </div>
                        </div>
                        <div className="text-center md:text-left flex-1">
                            <h1 className="text-3xl font-black text-white">{ign}</h1>
                            <p className="text-indigo-400 font-medium">Pro Member</p>
                        </div>
                        <div className="flex gap-4">
                            <div className="bg-[#0F1014]/50 p-4 rounded-2xl border border-white/5 text-center min-w-[100px]">
                                <p className="text-xs text-gray-400 uppercase font-bold">Matches</p>
                                <p className="text-xl font-black text-white">{myTournaments.length}</p>
                            </div>
                            <div className="bg-[#0F1014]/50 p-4 rounded-2xl border border-white/5 text-center min-w-[100px]">
                                <p className="text-xs text-gray-400 uppercase font-bold">Wins</p>
                                <p className="text-xl font-black text-yellow-500">{myTournaments.filter(t => t.participants.find(p => p.inGameName === ign)?.isWinner).length}</p>
                            </div>
                            <div className="bg-[#0F1014]/50 p-4 rounded-2xl border border-white/5 text-center min-w-[100px]">
                                <p className="text-xs text-gray-400 uppercase font-bold">Wallet</p>
                                <p className="text-xl font-black text-green-400">₹{balance}</p>
                            </div>
                        </div>
                        <button onClick={handleLogout} className="absolute top-0 right-0 p-4 text-gray-500 hover:text-white">
                             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" /></svg>
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex p-1 bg-[#1A1C25] rounded-xl mb-8 border border-white/5 max-w-md mx-auto md:mx-0">
                    <button 
                        onClick={() => setActiveTab('matches')} 
                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'matches' ? 'bg-[#2E323E] text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        My Matches
                    </button>
                    <button 
                        onClick={() => setActiveTab('wallet')} 
                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'wallet' ? 'bg-[#2E323E] text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        Wallet
                    </button>
                    <button 
                        onClick={() => setActiveTab('rewards')} 
                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'rewards' ? 'bg-[#2E323E] text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                        Rewards
                    </button>
                </div>

                {/* Content */}
                <div className="animate-fade-in-up">
                {activeTab === 'matches' && (
                    <div className="space-y-4">
                        {myTournaments.length === 0 && (
                            <div className="text-center py-10">
                                <p className="text-gray-500">You haven't joined any tournaments yet.</p>
                                <Link to="/" className="mt-4 inline-block text-indigo-500 font-bold hover:underline">Find a Tournament</Link>
                            </div>
                        )}
                        {myTournaments.map(t => {
                            const p = t.participants.find(part => part.inGameName.toLowerCase() === ign.toLowerCase());
                            return (
                                <div key={t.id} className="bg-[#1A1C25] rounded-3xl border border-white/5 overflow-hidden">
                                    <div className="p-5 flex justify-between items-start">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-xs font-bold text-indigo-400 bg-indigo-400/10 px-2 py-0.5 rounded uppercase">{t.mode}</span>
                                                {p?.isWinner && <span className="text-xs font-bold text-black bg-yellow-500 px-2 py-0.5 rounded uppercase">Winner</span>}
                                            </div>
                                            <h3 className="text-lg font-bold text-white">{t.title}</h3>
                                            <p className="text-sm text-gray-400 mt-1">{new Date(t.schedule).toLocaleString()}</p>
                                        </div>
                                        <div className="text-right">
                                            <MatchTimer tournament={t} onComplete={() => handleMatchComplete(t)} />
                                        </div>
                                    </div>
                                    
                                    {/* Room Details */}
                                    <div className="bg-[#0F1014] p-5 border-t border-white/5">
                                        <p className="text-green-400 text-sm font-bold mb-3 flex items-center gap-2">
                                            <Icons.LockOpen /> Room Access
                                        </p>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-[#1A1C25] p-3 rounded-xl border border-white/5">
                                                <p className="text-gray-500 text-[10px] uppercase font-bold tracking-wider">Room ID</p>
                                                <p className="text-white font-mono text-lg">{t.roomId || "Wait..."}</p>
                                            </div>
                                            <div className="bg-[#1A1C25] p-3 rounded-xl border border-white/5">
                                                <p className="text-gray-500 text-[10px] uppercase font-bold tracking-wider">Password</p>
                                                <p className="text-white font-mono text-lg">{t.roomPass || "Wait..."}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {activeTab === 'wallet' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Actions Area */}
                        <div className="bg-[#1A1C25] p-6 rounded-3xl border border-white/5 h-fit">
                            <div className="flex mb-6 bg-[#0F1014] p-1 rounded-xl">
                                <button 
                                    onClick={() => setWalletAction('deposit')}
                                    className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${walletAction === 'deposit' ? 'bg-[#2E323E] text-white' : 'text-gray-500'}`}
                                >
                                    Add Funds
                                </button>
                                <button 
                                    onClick={() => setWalletAction('withdraw')}
                                    className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${walletAction === 'withdraw' ? 'bg-[#2E323E] text-white' : 'text-gray-500'}`}
                                >
                                    Withdraw
                                </button>
                            </div>

                            {walletAction === 'deposit' && (
                                <div className="animate-fade-in">
                                    <div className="bg-white p-3 rounded-2xl mb-6 flex items-center gap-4">
                                        <img 
                                            src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=upi://pay?pa=${UPI_ID}&pn=IndTournament&cu=INR`} 
                                            alt="QR" 
                                            className="w-16 h-16"
                                        />
                                        <div className="text-black">
                                            <p className="font-bold text-sm">Scan QR Code</p>
                                            <p className="text-xs text-gray-600">{UPI_ID}</p>
                                            <p className="text-[10px] text-gray-500 mt-1">Min Deposit: ₹15</p>
                                        </div>
                                    </div>
                                    <form onSubmit={handleDeposit} className="space-y-4">
                                        <div>
                                            <label className="text-gray-400 text-xs font-bold uppercase ml-1">Amount</label>
                                            <input 
                                                type="number" 
                                                required 
                                                min="15"
                                                className="w-full mt-1 bg-[#0F1014] text-white p-3 rounded-xl border border-white/10 focus:border-green-500 outline-none transition-colors"
                                                placeholder="₹ 15"
                                                value={depositAmount}
                                                onChange={(e) => setDepositAmount(e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-gray-400 text-xs font-bold uppercase ml-1">UTR Number</label>
                                            <input 
                                                type="text" 
                                                required 
                                                className="w-full mt-1 bg-[#0F1014] text-white p-3 rounded-xl border border-white/10 focus:border-green-500 outline-none transition-colors"
                                                placeholder="12-digit Transaction ID"
                                                value={depositUtr}
                                                onChange={(e) => setDepositUtr(e.target.value)}
                                            />
                                        </div>
                                        <button type="submit" className="w-full bg-green-500 hover:bg-green-600 text-black font-bold py-3 rounded-xl transition-colors">
                                            Verify & Add
                                        </button>
                                    </form>
                                </div>
                            )}

                            {walletAction === 'withdraw' && (
                                <div className="animate-fade-in">
                                    <form onSubmit={handleWithdraw} className="space-y-4">
                                        <div>
                                            <label className="text-gray-400 text-xs font-bold uppercase ml-1">Amount</label>
                                            <input 
                                                type="number" 
                                                required 
                                                min="1"
                                                className="w-full mt-1 bg-[#0F1014] text-white p-3 rounded-xl border border-white/10 focus:border-red-500 outline-none transition-colors"
                                                placeholder="₹"
                                                value={withdrawAmount}
                                                onChange={(e) => setWithdrawAmount(e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-gray-400 text-xs font-bold uppercase ml-1">UPI ID</label>
                                            <input 
                                                type="text" 
                                                required 
                                                className="w-full mt-1 bg-[#0F1014] text-white p-3 rounded-xl border border-white/10 focus:border-red-500 outline-none transition-colors"
                                                placeholder="username@bank"
                                                value={withdrawUpi}
                                                onChange={(e) => setWithdrawUpi(e.target.value)}
                                            />
                                        </div>
                                        <button type="submit" className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl transition-colors">
                                            Request Cashout
                                        </button>
                                        <p className="text-xs text-gray-500 text-center mt-2">Processed within 24 hours.</p>
                                    </form>
                                </div>
                            )}
                        </div>

                        {/* Transaction History */}
                        <div className="bg-[#1A1C25] p-6 rounded-3xl border border-white/5">
                            <h3 className="text-lg font-bold text-white mb-4">Transaction History</h3>
                            <div className="space-y-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                                {transactions.length === 0 && <p className="text-gray-500 text-sm">No recent activity.</p>}
                                {transactions.map((t) => {
                                    // Determine styling based on type
                                    let typeColor = 'text-white';
                                    let amountColor = 'text-white';
                                    let icon = <Icons.Wallet />;
                                    let sign = '';
                                    let label = t.title || 'Transaction';

                                    if (t.type === 'DEPOSIT') {
                                        typeColor = 'text-green-400';
                                        amountColor = 'text-green-400';
                                        icon = <Icons.Bank />;
                                        sign = '+₹';
                                    } else if (t.type === 'WITHDRAW') {
                                        typeColor = 'text-red-400';
                                        amountColor = 'text-red-400';
                                        icon = <Icons.Wallet />;
                                        sign = '-₹';
                                    } else if (t.type === 'ENTRY') {
                                        typeColor = 'text-gray-300';
                                        amountColor = 'text-red-300';
                                        icon = <Icons.Game />;
                                        sign = '-₹';
                                    } else if (t.type === 'WIN') {
                                        typeColor = 'text-yellow-400';
                                        amountColor = 'text-yellow-400';
                                        icon = <Icons.Trophy />;
                                        sign = '+₹';
                                    } else if (t.type === 'REDEEM') {
                                        typeColor = 'text-purple-400';
                                        amountColor = 'text-purple-400';
                                        icon = <Icons.Cart />;
                                        sign = '-💎'; // Showing coins for redeem
                                    }

                                    return (
                                        <div key={t.id} className="flex justify-between items-center bg-[#0F1014] p-3 rounded-xl border border-white/5">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-full bg-white/5 ${typeColor}`}>
                                                    {icon}
                                                </div>
                                                <div>
                                                    <p className="text-white font-bold text-sm">{label}</p>
                                                    <p className="text-[10px] text-gray-500">{new Date(t.timestamp).toLocaleDateString()} • {new Date(t.timestamp).toLocaleTimeString()}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className={`font-bold text-sm ${amountColor}`}>
                                                    {sign}{t.amount}
                                                </p>
                                                <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                                                    t.status === 'PAID' || t.status === 'VERIFIED' || t.status === 'COMPLETED' ? 'bg-green-500/10 text-green-500' : 
                                                    t.status === 'REJECTED' ? 'bg-red-500/10 text-red-500' : 'bg-yellow-500/10 text-yellow-500'
                                                }`}>
                                                    {t.status}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'rewards' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <SpinWheel onWin={handleSpinWin} ign={ign} />
                            <RedeemShop ign={ign} onRedeem={handleTaskComplete} />
                        </div>
                        <div className="space-y-6">
                            <AirDrop onClaim={handleAirdropClaim} ign={ign} />
                            <TaskList ign={ign} onTaskComplete={handleTaskComplete} />
                        </div>
                    </div>
                )}
                </div>

                <div className="mt-8 text-center">
                    <button 
                        onClick={() => navigate('/admin')}
                        className="text-xs text-gray-800 hover:text-gray-600 dark:text-gray-700 dark:hover:text-gray-500"
                    >
                        Admin Access
                    </button>
                </div>

            </div>
            <BottomNav />
        </div>
    );
};

const Home = () => {
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [ign] = useState(localStorage.getItem('userIgn') || '');
    const navigate = useNavigate();

    useEffect(() => {
        setTournaments(getTournaments());
        const interval = setInterval(() => setTournaments(getTournaments()), 5000);
        return () => clearInterval(interval);
    }, []);

    const handleJoin = (tId: string, entryFee: number) => {
        if (!ign) {
            navigate('/profile');
            return;
        }
        const balance = getUserBalance(ign);
        if(balance < entryFee) {
            alert("Insufficient Balance! Please recharge.");
            navigate('/profile');
            return;
        }

        if(window.confirm(`Join match for ₹${entryFee}?`)) {
            const success = joinTournament(tId, ign);
            if(success) {
                alert("Joined Successfully!");
                setTournaments(getTournaments());
            } else {
                alert("Failed to join. Check slots or balance.");
            }
        }
    };

    return (
        <div className="min-h-screen bg-[#0F1014] pb-24">
            <Navbar />
            
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-[#1A1C25] border-b border-white/5">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-900/20 to-purple-900/20"></div>
                <div className="max-w-7xl mx-auto px-4 py-12 relative z-10 text-center">
                    <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-4">
                        PLAY. COMPETE. <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">EARN.</span>
                    </h1>
                    <p className="text-gray-400 max-w-lg mx-auto mb-8">
                        Join daily Free Fire tournaments, prove your skills, and win real cash rewards instantly.
                    </p>
                    <div className="flex justify-center gap-4">
                        <a href="#tournaments" className="bg-white text-black px-6 py-3 rounded-full font-bold hover:bg-gray-200 transition-colors">
                            Browse Matches
                        </a>
                        <Link to="/profile" className="bg-white/10 text-white px-6 py-3 rounded-full font-bold hover:bg-white/20 transition-colors backdrop-blur-sm">
                            My Dashboard
                        </Link>
                    </div>
                </div>
            </div>

            <div id="tournaments" className="max-w-7xl mx-auto px-4 py-8">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                    <Icons.Fire /> Live Tournaments
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tournaments.map(t => {
                        const isFull = t.filledSlots >= t.maxSlots;
                        const isJoined = t.participants.some(p => p.inGameName.toLowerCase() === ign.toLowerCase());

                        return (
                            <div key={t.id} className="bg-[#1A1C25] rounded-3xl border border-white/5 overflow-hidden group hover:border-indigo-500/30 transition-all">
                                <div className="h-32 bg-gray-800 relative">
                                    {t.bannerUrl ? (
                                        <img src={t.bannerUrl} alt={t.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                                            <Icons.Game />
                                        </div>
                                    )}
                                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-bold text-white border border-white/10">
                                        {t.map} • {t.mode}
                                    </div>
                                </div>
                                
                                <div className="p-5">
                                    <h3 className="text-xl font-bold text-white mb-2">{t.title}</h3>
                                    <div className="flex gap-4 text-sm text-gray-400 mb-4">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Prize Pool</span>
                                            <span className="text-yellow-400 font-bold text-lg">₹{t.prizePool}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Entry</span>
                                            <span className="text-white font-bold text-lg">₹{t.entryFee}</span>
                                        </div>
                                        <div className="flex flex-col">
                                                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Time</span>
                                                <span className="text-indigo-300 font-bold">{new Date(t.schedule).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        {/* Progress Bar */}
                                        <div>
                                            <div className="flex justify-between text-xs font-bold text-gray-400 mb-1">
                                                <span>Slots</span>
                                                <span className={isFull ? 'text-red-500' : 'text-green-500'}>{t.filledSlots}/{t.maxSlots}</span>
                                            </div>
                                            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                                                <div 
                                                    className={`h-full ${isFull ? 'bg-red-500' : 'bg-green-500'}`} 
                                                    style={{ width: `${(t.filledSlots / t.maxSlots) * 100}%` }}
                                                ></div>
                                            </div>
                                        </div>

                                        {isJoined ? (
                                            <button disabled className="w-full py-3 bg-gray-700 text-gray-400 font-bold rounded-xl cursor-not-allowed">
                                                Joined
                                            </button>
                                        ) : isFull ? (
                                            <button disabled className="w-full py-3 bg-gray-800 text-gray-500 font-bold rounded-xl cursor-not-allowed">
                                                Full
                                            </button>
                                        ) : (
                                            <button 
                                                onClick={() => handleJoin(t.id, t.entryFee)}
                                                className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors"
                                            >
                                                Join Now
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    {tournaments.length === 0 && (
                        <div className="col-span-full text-center py-12 bg-[#1A1C25] rounded-3xl border border-white/5">
                            <div className="inline-block p-4 rounded-full bg-gray-800 text-gray-500 mb-4">
                                <Icons.Game />
                            </div>
                            <h3 className="text-xl font-bold text-white">No Tournaments Found</h3>
                            <p className="text-gray-400">Check back later for new matches.</p>
                        </div>
                    )}
                </div>
            </div>
            <BottomNav />
        </div>
    );
};

const App = () => {
  return (
    <Router>
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    </Router>
  );
};

export default App;
    