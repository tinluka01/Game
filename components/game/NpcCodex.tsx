import React, { useState, useMemo } from 'react';
import { NPC, CharacterStat, StatType, NpcMood } from '../../types';

interface NpcCodexProps {
    npcs: NPC[];
    onToggleProtection: (npcId: string) => void;
    onDeleteRequest: (npcId: string) => void;
    onReorderNpc: (npcId: string, direction: 'up' | 'down') => void;
    onStatClick: (stat: CharacterStat & { name: string }, ownerName: string, ownerType: 'player' | 'npc', ownerId?: string) => void;
    recentlyUpdatedStats: Map<string, Set<string>>;
    isCheatModeOn: boolean;
    onOpenDirectEdit: (entityType: 'npc', entityId: string, propertyPath: string, currentValue: string | number, label: string) => void;
}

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

const getMoodTheme = (mood: NpcMood): { icon: string; color: string; } => {
    switch (mood) {
        case NpcMood.VUI_VE: return { icon: '😊', color: 'text-green-400' };
        case NpcMood.BUON_BA: return { icon: '😢', color: 'text-blue-400' };
        case NpcMood.TUC_GIAN: return { icon: '😠', color: 'text-red-500' };
        case NpcMood.THEM_MUON: return { icon: '😏', color: 'text-pink-400' };
        case NpcMood.BINH_THUONG:
        default:
            return { icon: '😐', color: 'text-gray-400' };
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
}> = ({ name, stat, isHighlighted, onClick }) => {
    const colorClasses = getStatColor(stat.type);
    const highlightClass = isHighlighted ? 'animate-flash' : '';
    const cleanName = name.replace(/\[\s*[\\/]?\s*(?:HN|DT)\s*\]/gi, '');

    return (
        <button
            onClick={onClick}
            className={`px-2 py-0.5 border rounded-md text-xs font-semibold transition-all duration-200 ease-in-out ${colorClasses} ${highlightClass}`}
            title={`Nhấn để xem chi tiết về "${cleanName}"`}
        >
            <span className="truncate">{cleanName}</span>
        </button>
    );
};

const DetailRow: React.FC<{ label: string; value: string | number | undefined | null; isCheatModeOn: boolean; onClick: () => void; isTextarea?: boolean; }> = 
({ label, value, isCheatModeOn, onClick, isTextarea = false }) => {
    if (value === undefined || value === null || value === '') return null;
    return (
        <div className="py-1.5 border-b border-white/5">
            <p className="text-xs font-semibold text-[#a08cb6]">{label}</p>
             <EditableField isCheatModeOn={isCheatModeOn} onClick={onClick}>
                <p className={`text-sm text-white ${isTextarea ? 'whitespace-pre-wrap' : 'truncate'}`}>{String(value)}</p>
            </EditableField>
        </div>
    );
};

const GridStat: React.FC<{ label: string; value: string | number | undefined | null; isCheatModeOn: boolean; onClick: () => void; }> = 
({ label, value, isCheatModeOn, onClick }) => {
    if (value === undefined || value === null) return null;
    return (
        <EditableField isCheatModeOn={isCheatModeOn} onClick={onClick}>
            <div className="text-center bg-black/20 p-1.5 rounded-md">
                <p className="text-xs font-semibold text-[#a08cb6] uppercase">{label}</p>
                <p className="text-base font-bold font-mono text-white">{String(value)}</p>
            </div>
        </EditableField>
    );
};

const MoodIndicator: React.FC<{ mood: NpcMood; isCheatModeOn: boolean; onClick: () => void }> = ({ mood, isCheatModeOn, onClick }) => {
    const { icon, color } = getMoodTheme(mood);
    return (
        <EditableField isCheatModeOn={isCheatModeOn} onClick={onClick}>
            <div className={`flex-shrink-0 flex items-center gap-1 text-xs font-bold px-1.5 py-0.5 rounded-md bg-black/30 ${color}`} title={`Tâm trạng: ${mood}`}>
                <span>{icon}</span>
                <span className="hidden sm:inline">{mood}</span>
            </div>
        </EditableField>
    );
};


const NpcEntry: React.FC<{ 
    npc: NPC; 
    onToggle: () => void; 
    onDelete: () => void;
    onReorder: (direction: 'up' | 'down') => void;
    isFirst: boolean;
    isLast: boolean;
    onStatClick: (stat: CharacterStat & { name: string }, ownerName: string, ownerType: 'player' | 'npc', ownerId?: string) => void;
    recentlyUpdatedStats: Set<string>;
    isCheatModeOn: boolean;
    onOpenDirectEdit: (entityType: 'npc', entityId: string, propertyPath: string, currentValue: string | number, label: string) => void;
}> = ({ npc, onToggle, onDelete, onReorder, isFirst, isLast, onStatClick, recentlyUpdatedStats, isCheatModeOn, onOpenDirectEdit }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    
    const allStats = npc.stats ? Object.entries(npc.stats)
        .map(([name, stat]) => ({ ...stat, name }))
        .filter(stat => stat.description) : [];

    const regularStatuses = allStats.filter(stat => 
        stat.type !== StatType.SPECIAL && stat.type !== StatType.KNOWLEDGE
    );
    const specialAttributes = allStats.filter(stat => stat.type === StatType.SPECIAL);
    const knowledgeEntries = allStats.filter(stat => stat.type === StatType.KNOWLEDGE);


    return (
        <div className="bg-black/20 rounded-lg border border-[#3a2d47]/50 overflow-hidden">
            <div className="w-full flex items-center p-3 text-left">
                <div className="flex flex-col mr-3 flex-shrink-0">
                    <button onClick={() => onReorder('up')} disabled={isFirst} className="p-0.5 text-gray-500 hover:text-white disabled:text-gray-700 disabled:cursor-not-allowed transition-colors" aria-label="Di chuyển lên">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" /></svg>
                    </button>
                    <button onClick={() => onReorder('down')} disabled={isLast} className="p-0.5 text-gray-500 hover:text-white disabled:text-gray-700 disabled:cursor-not-allowed transition-colors" aria-label="Di chuyển xuống">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                    </button>
                </div>
                 <EditableField
                    isCheatModeOn={isCheatModeOn}
                    onClick={() => onOpenDirectEdit('npc', npc.id, 'name', npc.name, `Tên của ${npc.name}`)}
                    className="flex-grow min-w-0"
                 >
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="w-full flex items-center gap-2 text-left hover:opacity-80 transition-opacity min-w-0"
                    >
                        <span className="font-bold text-lg text-white truncate">{npc.name}</span>
                        <MoodIndicator mood={npc.mood} isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('npc', npc.id, 'mood', npc.mood, `Tâm trạng của ${npc.name}`)} />
                    </button>
                 </EditableField>
                <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                    <button
                        onClick={onDelete}
                        disabled={npc.isProtected}
                        className="p-1 rounded-full text-gray-500 hover:text-red-500 disabled:text-gray-700 disabled:cursor-not-allowed disabled:hover:text-gray-700 transition-colors"
                        aria-label="Xóa NPC"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                        </svg>
                    </button>
                     <button 
                        onClick={onToggle}
                        className="p-1 rounded-full text-gray-500 hover:text-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-colors"
                        aria-label={npc.isProtected ? "Bỏ đánh dấu quan trọng" : "Đánh dấu quan trọng"}
                    >
                         {npc.isProtected ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                         ) : (
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                            </svg>
                         )}
                     </button>
                    <button onClick={() => setIsExpanded(!isExpanded)} className="p-1">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className={`h-5 w-5 text-[#a08cb6] transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                            viewBox="0 0 20 20"
                            fill="currentColor"
                        >
                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
            </div>
            {isExpanded && (
                <div className="px-3 pb-3 border-t border-[#3a2d47] animate-fade-in-fast space-y-3">
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-2">
                         <GridStat label="Nhan Sắc" value={npc.nhanSac} isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('npc', npc.id, 'nhanSac', npc.nhanSac, `Nhan Sắc của ${npc.name}`)} />
                         <GridStat label="Mị Lực" value={npc.miLuc} isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('npc', npc.id, 'miLuc', npc.miLuc, `Mị Lực của ${npc.name}`)} />
                         <GridStat label="Vận Khí" value={npc.vanKhi} isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('npc', npc.id, 'vanKhi', npc.vanKhi, `Vận Khí của ${npc.name}`)} />
                         <GridStat label="Thiện Cảm" value={npc.thienCam} isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('npc', npc.id, 'thienCam', npc.thienCam, `Thiện Cảm của ${npc.name}`)} />
                         <GridStat label="Phục Tùng" value={npc.phucTung} isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('npc', npc.id, 'phucTung', npc.phucTung, `Phục Tùng của ${npc.name}`)} />
                         <GridStat label="Thỏa Mãn" value={npc.thoaMan} isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('npc', npc.id, 'thoaMan', npc.thoaMan, `Thỏa Mãn của ${npc.name}`)} />
                    </div>
                    <div>
                        <DetailRow label="Giới tính" value={npc.gender} isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('npc', npc.id, 'gender', npc.gender, `Giới tính của ${npc.name}`)} />
                        <DetailRow label="Tính cách" value={npc.personality} isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('npc', npc.id, 'personality', npc.personality, `Tính cách của ${npc.name}`)} isTextarea />
                        <DetailRow label="Ngoại Hình" value={npc.ngoaiHinh} isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('npc', npc.id, 'ngoaiHinh', npc.ngoaiHinh, `Ngoại hình của ${npc.name}`)} isTextarea />
                        <DetailRow label="Mối quan hệ" value={npc.relationship} isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('npc', npc.id, 'relationship', npc.relationship, `Mối quan hệ của ${npc.name}`)} />
                        <DetailRow label="Trạng thái" value={npc.status} isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('npc', npc.id, 'status', npc.status, `Trạng thái của ${npc.name}`)} isTextarea />
                        <DetailRow label="Tương tác cuối" value={npc.lastInteractionSummary} isCheatModeOn={isCheatModeOn} onClick={() => onOpenDirectEdit('npc', npc.id, 'lastInteractionSummary', npc.lastInteractionSummary, `Tương tác cuối của ${npc.name}`)} isTextarea />
                    </div>
                    
                    {regularStatuses.length > 0 && (
                        <div className="pt-2 border-t border-[#3a2d47]/50">
                             <h4 className="text-sm font-bold text-[#e02585] mb-2">Trạng thái</h4>
                             <div className="flex flex-wrap gap-2">
                                {regularStatuses.map((stat) => (
                                    <StatTag 
                                        key={stat.name} 
                                        name={stat.name} 
                                        stat={stat} 
                                        isHighlighted={recentlyUpdatedStats.has(stat.name)}
                                        onClick={() => onStatClick(stat, npc.name, 'npc', npc.id)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                    {specialAttributes.length > 0 && (
                         <div className="pt-2 border-t border-[#3a2d47]/50">
                             <h4 className="text-sm font-bold text-[#e02585] mb-2">Đặc biệt</h4>
                             <div className="flex flex-wrap gap-2">
                                {specialAttributes.map((stat) => (
                                    <StatTag 
                                        key={stat.name} 
                                        name={stat.name} 
                                        stat={stat} 
                                        isHighlighted={recentlyUpdatedStats.has(stat.name)}
                                        onClick={() => onStatClick(stat, npc.name, 'npc', npc.id)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                     {knowledgeEntries.length > 0 && (
                        <div className="pt-2 border-t border-[#3a2d47]/50">
                             <h4 className="text-sm font-bold text-blue-400 mb-2">Tri thức & Nhận thức</h4>
                             <div className="flex flex-wrap gap-2">
                                {knowledgeEntries.map((stat) => (
                                    <StatTag 
                                        key={stat.name} 
                                        name={stat.name} 
                                        stat={stat} 
                                        isHighlighted={recentlyUpdatedStats.has(stat.name)}
                                        onClick={() => onStatClick(stat, npc.name, 'npc', npc.id)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};


const NpcCodex: React.FC<NpcCodexProps> = ({ npcs, onToggleProtection, onDeleteRequest, onReorderNpc, onStatClick, recentlyUpdatedStats, isCheatModeOn, onOpenDirectEdit }) => {
    const sortedNpcs = useMemo(() => {
        return [...npcs].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    }, [npcs]);

    return (
        <div className="h-full flex flex-col">
            <div className="overflow-y-auto p-2 flex-grow custom-scrollbar">
                 {sortedNpcs.length === 0 ? (
                    <p className="text-center text-sm text-[#a08cb6] p-4">Chưa gặp gỡ nhân vật nào.</p>
                ) : (
                    <div className="space-y-2">
                        {sortedNpcs.map((npc, index) => (
                            <NpcEntry 
                                key={npc.id} 
                                npc={npc} 
                                onToggle={() => onToggleProtection(npc.id)}
                                onDelete={() => onDeleteRequest(npc.id)}
                                onReorder={(direction) => onReorderNpc(npc.id, direction)}
                                isFirst={index === 0}
                                isLast={index === sortedNpcs.length - 1}
                                onStatClick={onStatClick}
                                recentlyUpdatedStats={recentlyUpdatedStats.get(npc.id) || new Set()}
                                isCheatModeOn={isCheatModeOn}
                                onOpenDirectEdit={onOpenDirectEdit}
                            />
                        ))}
                    </div>
                )}
            </div>
            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #633aab; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #e02585; }
                @keyframes fade-in-fast {
                    from { opacity: 0; transform: translateY(-5px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-fast {
                    animation: fade-in-fast 0.3s ease-out forwards;
                }
                @keyframes flash { 
                    0%, 100% { box-shadow: 0 0 2px rgba(255, 191, 0, 0.4); } 
                    50% { box-shadow: 0 0 10px 3px rgba(255, 191, 0, 0.8); }
                }
                .animate-flash { animation: flash 1.5s ease-in-out infinite; }
             `}</style>
        </div>
    );
};

export default NpcCodex;