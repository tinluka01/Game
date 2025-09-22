import React, { useState } from 'react';
import { CharacterStats, CharacterStat, StatType, CharacterCoreStats, WorldCreationState, CultivationState } from '../../types';

interface CharacterSheetProps {
    stats: CharacterStats;
    coreStats: CharacterCoreStats | null;
    cultivation: CultivationState;
    character: WorldCreationState['character'];
    playerStatOrder: string[];
    onStatClick: (stat: CharacterStat & { name: string }) => void;
    isLoading: boolean;
    recentlyUpdatedStats: Set<string>;
    onOpenCreateStatModal: () => void;
    isCheatModeOn: boolean;
    onOpenDirectEdit: (entityType: 'player', entityId: undefined, propertyPath: string, currentValue: string | number, label: string) => void;
}

type StatTab = 'stats' | 'profile';

const getStatColor = (type: StatType): string => {
  switch (type) {
    case StatType.GOOD: return 'border-green-400 bg-green-900/50 hover:bg-green-800/60 text-green-200';
    case StatType.BAD: return 'border-red-400 bg-red-900/50 hover:bg-red-800/60 text-red-200';
    case StatType.INJURY: return 'border-orange-400 bg-orange-900/50 hover:bg-orange-800/60 text-orange-200';
    case StatType.NSFW: return 'border-pink-400 bg-pink-900/50 hover:bg-pink-800/60 text-pink-200';
    case StatType.SPECIAL: return 'border-violet-400 bg-indigo-950/60 hover:bg-violet-950/80 text-violet-200';
    case StatType.KNOWLEDGE: return 'border-blue-400 bg-blue-900/50 hover:bg-blue-800/60 text-blue-200';
    case StatType.NEUTRAL:
    default:
        return 'border-gray-500 bg-gray-800/50 hover:bg-gray-700/60 text-gray-300';
  }
};

const EditableField: React.FC<{ isCheatModeOn: boolean; onClick: () => void; children: React.ReactNode; className?: string, title?: string }> = 
({ isCheatModeOn, onClick, children, className = '', title = 'Nhấn để chỉnh sửa' }) => {
    if (isCheatModeOn) {
        return (
            <button
                onClick={onClick}
                className={`w-full text-left p-1 -m-1 rounded hover:bg-yellow-500/20 transition-colors ${className}`}
                title={title}
            >
                {children}
            </button>
        );
    }
    return <div className={className}>{children}</div>;
};

const StatTag: React.FC<{
    name: string;
    stat: CharacterStat;
    isHighlighted: boolean;
    onClick: () => void;
    disabled: boolean;
}> = ({ name, stat, isHighlighted, onClick, disabled }) => {
    const colorClasses = getStatColor(stat.type);
    const highlightClass = isHighlighted ? 'animate-flash' : '';
    const cleanName = name.replace(/\[\s*[\\/]?\s*(?:HN|DT)\s*\]/gi, '');


    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`w-full text-left px-3 py-1.5 border rounded-md text-sm font-semibold transition-all duration-200 ease-in-out ${colorClasses} ${highlightClass} disabled:opacity-50 disabled:cursor-not-allowed`}
            title={disabled ? '' : `Nhấn để xem chi tiết về "${cleanName}"`}
        >
            <span className="break-words">{cleanName}</span>
        </button>
    );
};

const CharacterSheet: React.FC<CharacterSheetProps> = ({ stats, coreStats, cultivation, character, playerStatOrder, onStatClick, isLoading, recentlyUpdatedStats, onOpenCreateStatModal, isCheatModeOn, onOpenDirectEdit }) => {
    const [activeTab, setActiveTab] = useState<StatTab>('stats');
    const [activeStatSubTab, setActiveStatSubTab] = useState<'statuses' | 'special' | 'knowledge'>('statuses');

    const orderedStats = playerStatOrder && playerStatOrder.length > 0 ? playerStatOrder : Object.keys(stats);
    
    const allStats = orderedStats
        .map(key => ({ ...stats[key], name: key }))
        .filter(stat => stat.description); 

    const regularStatuses = allStats.filter(stat => 
        stat.type !== StatType.SPECIAL && stat.type !== StatType.KNOWLEDGE
    );
    const specialAttributes = allStats.filter(stat => stat.type === StatType.SPECIAL);
    const knowledgeEntries = allStats.filter(stat => stat.type === StatType.KNOWLEDGE);

    const StatSubTabButton: React.FC<{ tab: 'statuses' | 'special' | 'knowledge'; label: string; count?: number }> = ({ tab, label, count }) => {
        const isActive = activeStatSubTab === tab;
        return (
            <button
                onClick={() => setActiveStatSubTab(tab)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold uppercase tracking-wider transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1d1526] focus:ring-[#e02585] border-b-4 ${
                    isActive
                        ? 'text-white border-[#e02585]'
                        : 'text-[#a08cb6] border-transparent hover:bg-white/5 hover:text-white'
                }`}
            >
                <span>{label}</span>
                {count !== undefined && <span className={`px-1.5 py-0.5 rounded-full text-xs font-mono ${isActive ? 'bg-white/20' : 'bg-black/30'}`}>{count}</span>}
            </button>
        );
    };

    const renderStatSubTabContent = () => {
        let items;
        let emptyMessage;

        switch(activeStatSubTab) {
            case 'special':
                items = specialAttributes;
                emptyMessage = "Không có năng lực hay vật phẩm đặc biệt nào.";
                break;
            case 'knowledge':
                items = knowledgeEntries;
                emptyMessage = "Chưa có thông tin hay nhận thức đặc biệt nào.";
                break;
            case 'statuses':
            default:
                items = regularStatuses;
                emptyMessage = "Không có trạng thái nào.";
        }

        return (
            <div className="p-2 space-y-2 animate-fade-in-fast">
                {items.length > 0 ? (
                    items.map(stat => (
                        <StatTag
                            key={stat.name}
                            name={stat.name}
                            stat={stat}
                            isHighlighted={recentlyUpdatedStats.has(stat.name)}
                            onClick={() => onStatClick(stat)}
                            disabled={isLoading}
                        />
                    ))
                ) : (
                    <p className="text-center text-xs text-gray-500 pt-8">{emptyMessage}</p>
                )}
            </div>
        );
    };

    const ProfileDetail: React.FC<{label: string; value: string | number; propertyPath: string; isTextarea?: boolean}> = ({ label, value, propertyPath, isTextarea = false }) => (
        <div className="py-1.5">
            <p className="text-sm font-semibold text-[#a08cb6]">{label}</p>
            <EditableField
                isCheatModeOn={isCheatModeOn}
                onClick={() => onOpenDirectEdit('player', undefined, propertyPath, value, label)}
            >
                <p className={`text-base text-white ${isTextarea ? 'whitespace-pre-wrap' : 'truncate'}`}>{String(value)}</p>
            </EditableField>
        </div>
    );

    return (
        <div className="h-full flex flex-col">
            <div className="flex-shrink-0 flex overflow-hidden">
                <button onClick={() => setActiveTab('stats')} className={`flex-1 py-3 text-sm sm:text-base font-bold uppercase tracking-wider transition-all duration-300 focus:outline-none ${activeTab === 'stats' ? 'text-white bg-[#e02585]' : 'text-[#a08cb6] bg-black/20 hover:bg-white/10'}`}>Trạng thái & Chỉ số</button>
                <button onClick={() => setActiveTab('profile')} className={`flex-1 py-3 text-sm sm:text-base font-bold uppercase tracking-wider transition-all duration-300 focus:outline-none ${activeTab === 'profile' ? 'text-white bg-[#e02585]' : 'text-[#a08cb6] bg-black/20 hover:bg-white/10'}`}>Hồ sơ</button>
            </div>
           
            <div className="flex-grow min-h-0 overflow-y-auto custom-scrollbar">
                 {activeTab === 'stats' && (
                    <div className="animate-fade-in-fast">
                        {coreStats && (
                            <>
                                <div className="p-3 bg-black/25 flex-shrink-0 text-center border-b-2 border-[#3a2d47]">
                                    <h3 className="text-lg font-bold text-[#e02585] font-rajdhani uppercase tracking-wider">{cultivation.realm}</h3>
                                    <p className="text-sm font-semibold text-amber-300">{cultivation.subStage}</p>
                                </div>
                                <div className="p-3 bg-black/25 flex-shrink-0 grid grid-cols-2 gap-x-4 gap-y-2">
                                     <EditableField isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('player', undefined, 'coreStats.hp', coreStats.hp, 'HP Hiện tại')}>
                                        <div className="text-sm font-semibold text-[#a08cb6]">HP: <span className="font-bold text-white font-mono">{coreStats.hp} / {coreStats.maxHp}</span></div>
                                    </EditableField>
                                     <EditableField isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('player', undefined, 'coreStats.mp', coreStats.mp, 'MP Hiện tại')}>
                                        <div className="text-sm font-semibold text-[#a08cb6]">MP: <span className="font-bold text-white font-mono">{coreStats.mp} / {coreStats.maxMp}</span></div>
                                    </EditableField>
                                     <EditableField isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('player', undefined, 'coreStats.tl', coreStats.tl, 'Thể Lực Hiện tại')}>
                                        <div className="text-sm font-semibold text-[#a08cb6]">Thể Lực: <span className="font-bold text-white font-mono">{coreStats.tl} / {coreStats.maxTl}</span></div>
                                    </EditableField>
                                     <EditableField isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('player', undefined, 'coreStats.cum', coreStats.cum, 'Khoái Cảm Hiện tại')}>
                                        <div className="text-sm font-semibold text-[#a08cb6]">Khoái Cảm: <span className="font-bold text-white font-mono">{coreStats.cum} / 100</span></div>
                                    </EditableField>
                                </div>
                                <div className="grid grid-cols-3 gap-2 px-3 py-2 text-center bg-black/20 flex-shrink-0 border-y-2 border-[#3a2d47]">
                                    <EditableField isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('player', undefined, 'coreStats.nhanSac', coreStats.nhanSac, 'Nhan Sắc')}>
                                        <div>
                                            <p className="text-xs text-[#a08cb6] font-semibold">NHAN SẮC</p>
                                            <p className="text-lg font-bold font-mono text-white">{coreStats.nhanSac}</p>
                                        </div>
                                    </EditableField>
                                    <EditableField isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('player', undefined, 'coreStats.miLuc', coreStats.miLuc, 'Mị Lực')}>
                                        <div>
                                            <p className="text-xs text-[#a08cb6] font-semibold">MỊ LỰC</p>
                                            <p className="text-lg font-bold font-mono text-white">{coreStats.miLuc}</p>
                                        </div>
                                    </EditableField>
                                    <EditableField isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('player', undefined, 'coreStats.vanKhi', coreStats.vanKhi, 'Vận Khí')}>
                                        <div>
                                            <p className="text-xs text-[#a08cb6] font-semibold">VẬN KHÍ</p>
                                            <p className="text-lg font-bold font-mono text-white">{coreStats.vanKhi}</p>
                                        </div>
                                    </EditableField>
                                </div>
                            </>
                        )}
                        <div className="flex-shrink-0 flex border-b border-[#3a2d47]">
                            <StatSubTabButton tab="statuses" label="Trạng Thái" count={regularStatuses.length} />
                            <StatSubTabButton tab="special" label="Năng Lực" count={specialAttributes.length} />
                            <StatSubTabButton tab="knowledge" label="Tri Thức" count={knowledgeEntries.length} />
                        </div>
                        <div className="flex-grow min-h-0">
                            {renderStatSubTabContent()}
                        </div>
                         <div className="p-2 border-t border-[#3a2d47]">
                             <button
                                onClick={onOpenCreateStatModal}
                                disabled={isLoading}
                                className="w-full arcane-creator-btn"
                                title="Tạo thuộc tính mới"
                            >
                                [+ Thêm Thuộc Tính Mới]
                            </button>
                        </div>
                    </div>
                 )}
                 {activeTab === 'profile' && (
                    <div className="p-4 space-y-2 animate-fade-in-fast">
                        <ProfileDetail label="Tên" value={character.name} propertyPath="worldContext.character.name" />
                        <ProfileDetail label="Giới tính" value={character.gender === 'Tự định nghĩa' ? character.customGender : character.gender} propertyPath="worldContext.character.customGender" />
                        <ProfileDetail label="Tính cách" value={character.personality} propertyPath="worldContext.character.personality" isTextarea />
                        <ProfileDetail label="Ngoại hình" value={character.ngoaiHinh} propertyPath="worldContext.character.ngoaiHinh" isTextarea />
                        <ProfileDetail label="Tiểu sử" value={character.biography} propertyPath="worldContext.character.biography" isTextarea />
                    </div>
                 )}
            </div>
             <style>{`
                @keyframes flash { 
                    0%, 100% { box-shadow: 0 0 2px rgba(255, 191, 0, 0.4); } 
                    50% { box-shadow: 0 0 10px 3px rgba(255, 191, 0, 0.8); }
                }
                .animate-flash { animation: flash 1.5s ease-in-out infinite; }
                
                @keyframes fade-in-fast {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in-fast {
                    animation: fade-in-fast 0.3s ease-out forwards;
                }

                .arcane-creator-btn {
                    font-family: 'Rajdhani', sans-serif;
                    color: #a08cb6;
                    background-color: transparent;
                    border: 1px solid transparent;
                    padding: 4px 8px;
                    border-radius: 4px;
                    font-size: 0.9rem;
                    font-weight: 600;
                    transition: all 0.3s ease;
                    text-shadow: 0 0 3px rgba(160, 140, 182, 0.5);
                }
                .arcane-creator-btn:hover:not(:disabled) {
                    color: #e02585;
                    border-color: #e02585;
                    text-shadow: 0 0 8px rgba(224, 37, 133, 0.7);
                }
             `}</style>
        </div>
    );
};

export default CharacterSheet;