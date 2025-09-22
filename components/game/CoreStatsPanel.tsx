import React from 'react';
import { CharacterCoreStats, CultivationState } from '../../types';

interface CoreStatsPanelProps {
    stats: CharacterCoreStats | null;
    cultivation: CultivationState | undefined;
}

const StatBar: React.FC<{
    current: number;
    max: number;
    label: string;
    barColor: string;
    borderColor: string;
}> = ({ current, max, label, barColor, borderColor }) => {
    const percentage = max > 0 ? (current / max) * 100 : 0;
    return (
        <div>
            <div className={`h-3 w-full bg-gray-700 rounded-full overflow-hidden border ${borderColor}`}>
                <div className={`h-full ${barColor} rounded-full`} style={{ width: `${percentage}%` }} title={`${label}: ${current} / ${max}`}></div>
            </div>
            <div className="flex justify-between items-baseline text-sm">
                <span className="font-semibold text-[#a08cb6]">{label}:</span>
                <span className="font-bold text-white font-mono">{`${current} / ${max}`}</span>
            </div>
        </div>
    );
};


const CoreStatsPanel: React.FC<CoreStatsPanelProps> = ({ stats, cultivation }) => {

    if (!stats || !cultivation) {
        return (
            <div className="p-4 text-center text-gray-500">
                Đang tải dữ liệu nhân vật...
            </div>
        );
    }

    return (
        <div className="p-3 bg-black/25 flex-shrink-0">
            <div className="text-center mb-3">
                <h3 className="text-lg font-bold text-[#e02585] font-rajdhani uppercase tracking-wider">{cultivation.realm}</h3>
                <p className="text-sm font-semibold text-amber-300">{cultivation.subStage}</p>
            </div>
            
            <div className="space-y-1">
                <StatBar current={stats.hp} max={stats.maxHp} label="HP" barColor="bg-red-500" borderColor="border-red-900" />
                <StatBar current={stats.mp} max={stats.maxMp} label="MP" barColor="bg-blue-500" borderColor="border-blue-900" />
                <StatBar current={stats.tl} max={stats.maxTl} label="TL" barColor="bg-green-500" borderColor="border-green-900" />
                
                {/* CUM Bar */}
                <div>
                    <div className="h-3 w-full bg-gray-700 rounded-full overflow-hidden border border-pink-900">
                        <div className="h-full bg-pink-500 rounded-full" style={{ width: `${stats.cum}%` }} title={`CUM: ${stats.cum} / 100`}></div>
                    </div>
                    <div className="flex justify-between items-baseline text-sm">
                        <span className="font-semibold text-[#a08cb6]">CUM:</span>
                        <span className="font-bold text-white font-mono">{`${stats.cum} / 100`}</span>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default CoreStatsPanel;