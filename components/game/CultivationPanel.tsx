
import React, { useEffect, useState } from 'react';
import { GameState, CultivationSubStage } from '../../types';
import Button from '../ui/Button';
import * as CultivationService from '../../services/CultivationService';

interface CultivationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  gameState: GameState | null;
  gainCultivationExp: (amount: number) => void;
  handleBreakthrough: () => void;
  advanceTime: (minutes: number) => void;
}

const ProgressBar: React.FC<{ value: number; max: number; label: string }> = ({ value, max, label }) => {
  const percentage = max > 0 ? (value / max) * 100 : 0;
  return (
    <div>
        <div className="flex justify-between items-baseline mb-1 text-sm">
            <span className="text-gray-300">{label}</span>
            <span className="font-mono font-semibold text-white">{Math.floor(value)} / {max}</span>
        </div>
        <div className="h-4 w-full bg-black/30 rounded-full overflow-hidden border-2 border-amber-800">
            <div 
                className="h-full bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full transition-all duration-500 ease-linear" 
                style={{ width: `${percentage}%` }}
            ></div>
        </div>
    </div>
  );
};


const CultivationPanel: React.FC<CultivationPanelProps> = ({ isOpen, onClose, gameState, gainCultivationExp, handleBreakthrough, advanceTime }) => {
    const [expGainRate, setExpGainRate] = useState(0);

    useEffect(() => {
        if (!isOpen || !gameState) return;

        // Calculate EXP gain rate
        const realmLevel = CultivationService.getRealmLevel(gameState.cultivation.realm as any);
        const baseRate = 1 + (realmLevel * 10);
        // TODO: Add buffs from stats in the future
        setExpGainRate(baseRate);

        const interval = setInterval(() => {
           gainCultivationExp(baseRate);
           advanceTime(2); // Time passes 2x faster
        }, 1000);

        return () => clearInterval(interval);
    }, [isOpen, gameState, gainCultivationExp, advanceTime]);

    if (!isOpen || !gameState) return null;
    
    const { cultivation } = gameState;
    // FIX: Safely access optional properties and use CultivationSubStage enum
    const canBreakthrough = cultivation.subStage === CultivationSubStage.LATE && (cultivation.exp ?? 0) >= (cultivation.expToNextStage ?? Infinity);

    const calculateTotalExpInRealm = () => {
        // FIX: Safely access optional properties
        let total = cultivation.exp ?? 0;
        const subStageExps = CultivationService.getExpForSubStages(cultivation.expToNextRealm ?? 1);
        if (cultivation.subStage === CultivationSubStage.MID) {
            total += subStageExps[CultivationSubStage.EARLY];
        } else if (cultivation.subStage === CultivationSubStage.LATE) {
            total += subStageExps[CultivationSubStage.EARLY] + subStageExps[CultivationSubStage.MID];
        }
        return total;
    }


    return (
         <div 
            className="fixed inset-0 bg-black bg-opacity-80 z-50 flex justify-center items-center p-4 animate-fade-in-fast"
            onClick={onClose}
        >
            <div 
                className="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 backdrop-blur-xl border-2 border-amber-500 shadow-[0_0_40px_rgba(251,191,36,0.5),inset_0_0_20px_rgba(251,191,36,0.3)] rounded-2xl w-full max-w-lg"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="p-6 text-center border-b-2 border-amber-500/30">
                    <h2 className="text-3xl font-bold text-amber-300 font-rajdhani tracking-wider" style={{ textShadow: '0 0 12px rgba(251, 191, 36, 0.9)' }}>
                        Bế Quan Tu Luyện
                    </h2>
                </header>
                
                <main className="p-6 space-y-6">
                    <div className="text-center">
                        <p className="text-lg text-gray-400">Cảnh giới hiện tại</p>
                        <p className="text-3xl font-bold text-white">{cultivation.realm} - {cultivation.subStage}</p>
                    </div>

                    <div className="space-y-4">
                        <ProgressBar 
                            // FIX: Safely access optional properties
                            value={cultivation.exp ?? 0}
                            max={cultivation.expToNextStage ?? 1}
                            label="Tu vi giai đoạn"
                        />
                         <ProgressBar 
                            value={calculateTotalExpInRealm()}
                            // FIX: Safely access optional properties
                            max={cultivation.expToNextRealm ?? 1}
                            label="Tu vi cảnh giới"
                        />
                    </div>
                    
                    <div className="text-center text-lg font-semibold text-yellow-400">
                        +{expGainRate.toFixed(0)} EXP / giây
                    </div>

                </main>

                <footer className="p-6 border-t-2 border-amber-500/30 bg-black/20 rounded-b-2xl">
                    <Button onClick={handleBreakthrough} variant="primary" className="w-full" disabled={!canBreakthrough}>
                        {canBreakthrough ? 'Đột Phá' : `Cần đạt Hậu Kỳ & đủ tu vi`}
                    </Button>
                     <p className="text-center text-xs text-gray-500 mt-2">Đóng cửa sổ này sẽ tạm dừng tu luyện.</p>
                </footer>
            </div>
             <style>{`
                @keyframes fade-in-fast {
                from { opacity: 0; }
                to { opacity: 1; }
                }
                .animate-fade-in-fast { animation: fade-in-fast 0.3s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default CultivationPanel;
