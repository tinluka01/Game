import React, { useState } from 'react';
import { WorldCreationState, InitialFaction, InitialNpc, NpcMood } from '../../types';
import FormSection from './FormSection';
import InputField from '../ui/InputField';
import TextareaField from '../ui/TextareaField';
import Button from '../ui/Button';
import { useSettings } from '../../hooks/useSettings';
import * as WorldCreationService from '../../services/WorldCreationService';
import { SparklesIcon } from '../icons/SparklesIcon';

interface InitialEntitiesFormProps {
    state: WorldCreationState;
    setState: React.Dispatch<React.SetStateAction<WorldCreationState>>;
    settingsHook: ReturnType<typeof useSettings>;
    isGenerating: boolean;
    setIsGenerating: (isGenerating: boolean) => void;
}

const TrashIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
    </svg>
);

const ChevronIcon: React.FC<{ isExpanded: boolean }> = ({ isExpanded }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const getRandomStat = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const InitialEntitiesForm: React.FC<InitialEntitiesFormProps> = ({ state, setState, settingsHook, isGenerating, setIsGenerating }) => {
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
    const { geminiService } = settingsHook;

    const toggleExpand = (id: string) => {
        setExpandedIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) newSet.delete(id);
            else newSet.add(id);
            return newSet;
        });
    };
    
    const handleGenerateFactions = async () => {
        if (!geminiService || isGenerating) return;
        setIsGenerating(true);
        try {
            const newFactions = await WorldCreationService.generateFactions(state, geminiService);
            setState(s => ({...s, initialFactions: [...s.initialFactions, ...newFactions]}));
        } catch(e: any) {
            let errorMessage = e.message || 'Lỗi không xác định';
            if (errorMessage.includes("429") && errorMessage.includes("RESOURCE_EXHAUSTED")) {
                errorMessage = "Bạn đã gửi quá nhiều yêu cầu trong một thời gian ngắn. Vui lòng chờ một lát rồi thử lại.";
            }
            alert(`Lỗi tạo thế lực: ${errorMessage}`);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleGenerateNpcs = async () => {
        if (!geminiService || isGenerating) return;
        setIsGenerating(true);
        try {
            const newNpcs = await WorldCreationService.generateNpcs(state, geminiService);
            setState(s => ({...s, initialNpcs: [...s.initialNpcs, ...newNpcs]}));
        } catch(e: any) {
            let errorMessage = e.message || 'Lỗi không xác định';
            if (errorMessage.includes("429") && errorMessage.includes("RESOURCE_EXHAUSTED")) {
                errorMessage = "Bạn đã gửi quá nhiều yêu cầu trong một thời gian ngắn. Vui lòng chờ một lát rồi thử lại.";
            }
            alert(`Lỗi tạo NPC: ${errorMessage}`);
        } finally {
            setIsGenerating(false);
        }
    };


    // --- Faction Handlers ---
    const handleAddFaction = () => {
        const newFaction: InitialFaction = {
            id: `faction_${Date.now()}`,
            name: '', type: '', style: '', territory: '',
            reputation: 'Trung lập', powerLevel: 'Trung bình',
            resources: '', playerRelation: '', description: ''
        };
        setState(s => ({ ...s, initialFactions: [...s.initialFactions, newFaction] }));
        toggleExpand(newFaction.id);
    };

    const handleRemoveFaction = (id: string) => {
        setState(s => ({ ...s, initialFactions: s.initialFactions.filter(f => f.id !== id) }));
    };

    const handleFactionChange = (id: string, field: keyof Omit<InitialFaction, 'id'>, value: any) => {
        setState(s => ({
            ...s,
            initialFactions: s.initialFactions.map(f => f.id === id ? { ...f, [field]: value } : f)
        }));
    };

    // --- NPC Handlers ---
    const handleAddNpc = () => {
        const newNpc: InitialNpc = {
            id: `npc_${Date.now()}`,
            name: '', gender: '', personality: '', 
            appearance: '', backstory: '', factionId: 'independent',
            playerRelation: '', specialSetting: '',
            nhanSac: getRandomStat(40, 95),
            miLuc: getRandomStat(40, 95),
            vanKhi: getRandomStat(10, 80),
            thienCam: 50,
            phucTung: 0,
            thoaMan: 0,
            // FIX: Add missing 'mood' property to conform to the InitialNpc type.
            mood: NpcMood.BINH_THUONG,
        };
        setState(s => ({ ...s, initialNpcs: [...s.initialNpcs, newNpc] }));
        toggleExpand(newNpc.id);
    };

    const handleRemoveNpc = (id: string) => {
        setState(s => ({ ...s, initialNpcs: s.initialNpcs.filter(n => n.id !== id) }));
    };

    const handleNpcChange = (id: string, field: keyof Omit<InitialNpc, 'id'>, value: any) => {
        setState(s => ({
            ...s,
            initialNpcs: s.initialNpcs.map(n => n.id === id ? { ...n, [field]: value } : n)
        }));
    };

    return (
        <FormSection title="Tạo Thực Thể Ban Đầu" description="Xây dựng các thế lực và nhân vật quan trọng để làm thế giới thêm sống động.">
            {/* Factions Section */}
            <div>
                <div className="flex justify-between items-center mb-3">
                    <h3 className="text-xl font-bold text-white">Thế lực khởi đầu</h3>
                    <Button onClick={handleGenerateFactions} disabled={isGenerating} variant="secondary" className="!py-1.5 !px-3 !text-xs !w-auto inline-flex items-center gap-2">
                        <SparklesIcon isLoading={isGenerating} /> <span>AI Hỗ trợ</span>
                    </Button>
                </div>
                <div className="space-y-3">
                    {state.initialFactions.map(faction => {
                        const isExpanded = expandedIds.has(faction.id);
                        return (
                            <div key={faction.id} className="bg-black/20 rounded-lg border border-[#3a2d47]/50 overflow-hidden transition-all">
                                <div className="flex items-center p-3">
                                    <div className="flex-grow min-w-0">
                                        <InputField value={faction.name} onChange={e => handleFactionChange(faction.id, 'name', e.target.value)} id={`faction-name-${faction.id}`} placeholder="Tên thế lực" className="!py-1 !px-2 text-base font-semibold" />
                                    </div>
                                    <div className="flex items-center gap-1 ml-2">
                                        <button onClick={() => handleRemoveFaction(faction.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"><TrashIcon /></button>
                                        <button onClick={() => toggleExpand(faction.id)} className="p-1.5 text-gray-400 hover:text-white rounded-full transition-colors"><ChevronIcon isExpanded={isExpanded} /></button>
                                    </div>
                                </div>
                                {isExpanded && (
                                    <div className="p-3 border-t border-[#3a2d47] space-y-4 animate-fade-in-fast">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <InputField label="Loại thế lực" id={`faction-type-${faction.id}`} value={faction.type} onChange={e => handleFactionChange(faction.id, 'type', e.target.value)} placeholder="Tông môn, Gia tộc..."/>
                                            <InputField label="Đặc trưng / Phong cách" id={`faction-style-${faction.id}`} value={faction.style} onChange={e => handleFactionChange(faction.id, 'style', e.target.value)} placeholder="Kiếm đạo, Luyện đan..."/>
                                            <InputField label="Địa bàn / Vùng ảnh hưởng" id={`faction-territory-${faction.id}`} value={faction.territory} onChange={e => handleFactionChange(faction.id, 'territory', e.target.value)} placeholder="Thanh Vân Sơn..."/>
                                            <InputField label="Tài nguyên & Ưu thế" id={`faction-resources-${faction.id}`} value={faction.resources} onChange={e => handleFactionChange(faction.id, 'resources', e.target.value)} placeholder="Nhiều đệ tử, giàu có..."/>
                                            <div>
                                                <label htmlFor={`faction-rep-${faction.id}`} className="block text-sm font-medium text-[#e8dff5] mb-2">Danh tiếng</label>
                                                <select id={`faction-rep-${faction.id}`} value={faction.reputation} onChange={e => handleFactionChange(faction.id, 'reputation', e.target.value)} className="w-full px-4 py-3 bg-[#120c18] border-2 border-[#3a2d47] rounded-lg text-white">
                                                    <option value="Chính phái">Chính phái</option>
                                                    <option value="Trung lập">Trung lập</option>
                                                    <option value="Tà phái">Tà phái</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label htmlFor={`faction-power-${faction.id}`} className="block text-sm font-medium text-[#e8dff5] mb-2">Mức độ thế lực</label>
                                                <select id={`faction-power-${faction.id}`} value={faction.powerLevel} onChange={e => handleFactionChange(faction.id, 'powerLevel', e.target.value)} className="w-full px-4 py-3 bg-[#120c18] border-2 border-[#3a2d47] rounded-lg text-white">
                                                    <option value="Nhỏ">Nhỏ</option>
                                                    <option value="Trung bình">Trung bình</option>
                                                    <option value="Lớn">Lớn</option>
                                                    <option value="Bá chủ">Bá chủ</option>
                                                </select>
                                            </div>
                                        </div>
                                        <TextareaField 
                                            label="Mô Tả Thực Thể" 
                                            id={`faction-description-${faction.id}`} 
                                            value={faction.description} 
                                            onChange={e => handleFactionChange(faction.id, 'description', e.target.value)} 
                                            rows={3} 
                                            placeholder="Mô tả chi tiết về lịch sử, thành viên chủ chốt, mục tiêu, văn hóa... của thế lực này."
                                        />
                                         <TextareaField label="Quan hệ với người chơi" id={`faction-player-rel-${faction.id}`} value={faction.playerRelation} onChange={e => handleFactionChange(faction.id, 'playerRelation', e.target.value)} rows={2} placeholder="Thân thiện, huyết thù..."/>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    <Button onClick={handleAddFaction} variant="secondary" className="w-full">+ Thêm Thế lực</Button>
                </div>
            </div>

            {/* NPCs Section */}
            <div className="pt-6 border-t border-[#3a2d47]/50 mt-6">
                <div className="flex justify-between items-center mb-3">
                    <h3 className="text-xl font-bold text-white">NPC khởi đầu</h3>
                     <Button onClick={handleGenerateNpcs} disabled={isGenerating} variant="secondary" className="!py-1.5 !px-3 !text-xs !w-auto inline-flex items-center gap-2">
                        <SparklesIcon isLoading={isGenerating} /> <span>AI Hỗ trợ</span>
                    </Button>
                </div>
                <div className="space-y-3">
                     {state.initialNpcs.map(npc => {
                        const isExpanded = expandedIds.has(npc.id);
                        return (
                            <div key={npc.id} className="bg-black/20 rounded-lg border border-[#3a2d47]/50 overflow-hidden transition-all">
                                <div className="flex items-center p-3">
                                    <div className="flex-grow min-w-0">
                                        <InputField value={npc.name} onChange={e => handleNpcChange(npc.id, 'name', e.target.value)} id={`npc-name-${npc.id}`} placeholder="Tên NPC" className="!py-1 !px-2 text-base font-semibold" />
                                    </div>
                                    <div className="flex items-center gap-1 ml-2">
                                        <button onClick={() => handleRemoveNpc(npc.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"><TrashIcon /></button>
                                        <button onClick={() => toggleExpand(npc.id)} className="p-1.5 text-gray-400 hover:text-white rounded-full transition-colors"><ChevronIcon isExpanded={isExpanded} /></button>
                                    </div>
                                </div>
                                {isExpanded && (
                                    <div className="p-3 border-t border-[#3a2d47] space-y-4 animate-fade-in-fast">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <InputField label="Giới tính" id={`npc-gender-${npc.id}`} value={npc.gender} onChange={e => handleNpcChange(npc.id, 'gender', e.target.value)} placeholder="Nam, Nữ..."/>
                                            <InputField label="Tính cách" id={`npc-personality-${npc.id}`} value={npc.personality} onChange={e => handleNpcChange(npc.id, 'personality', e.target.value)} placeholder="Mưu mô, chính trực..."/>
                                            <div>
                                                <label htmlFor={`npc-faction-${npc.id}`} className="block text-sm font-medium text-[#e8dff5] mb-2">Thế lực hiện tại</label>
                                                <select id={`npc-faction-${npc.id}`} value={npc.factionId} onChange={e => handleNpcChange(npc.id, 'factionId', e.target.value)} className="w-full px-4 py-3 bg-[#120c18] border-2 border-[#3a2d47] rounded-lg text-white">
                                                    <option value="independent">Không thuộc thế lực nào</option>
                                                    {state.initialFactions.map(f => (
                                                        <option key={f.id} value={f.id}>{f.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                                            <InputField type="number" label="Nhan Sắc" id={`npc-nhan-sac-${npc.id}`} value={npc.nhanSac} onChange={e => handleNpcChange(npc.id, 'nhanSac', parseInt(e.target.value, 10) || 0)} />
                                            <InputField type="number" label="Mị Lực" id={`npc-mi-luc-${npc.id}`} value={npc.miLuc} onChange={e => handleNpcChange(npc.id, 'miLuc', parseInt(e.target.value, 10) || 0)} />
                                            <InputField type="number" label="Vận Khí" id={`npc-van-khi-${npc.id}`} value={npc.vanKhi} onChange={e => handleNpcChange(npc.id, 'vanKhi', parseInt(e.target.value, 10) || 0)} />
                                            <InputField type="number" label="Thiện Cảm" id={`npc-thien-cam-${npc.id}`} value={npc.thienCam} onChange={e => handleNpcChange(npc.id, 'thienCam', parseInt(e.target.value, 10) || 0)} />
                                            <InputField type="number" label="Phục Tùng" id={`npc-phuc-tung-${npc.id}`} value={npc.phucTung} onChange={e => handleNpcChange(npc.id, 'phucTung', parseInt(e.target.value, 10) || 0)} />
                                            <InputField type="number" label="Thỏa Mãn" id={`npc-thoa-man-${npc.id}`} value={npc.thoaMan} onChange={e => handleNpcChange(npc.id, 'thoaMan', parseInt(e.target.value, 10) || 0)} />
                                        </div>
                                        <TextareaField label="Chi tiết ngoại hình" id={`npc-appearance-${npc.id}`} value={npc.appearance} onChange={e => handleNpcChange(npc.id, 'appearance', e.target.value)} rows={2} placeholder="Tóc trắng, mắt đỏ..."/>
                                        <TextareaField label="Tiểu sử" id={`npc-backstory-${npc.id}`} value={npc.backstory} onChange={e => handleNpcChange(npc.id, 'backstory', e.target.value)} rows={2} placeholder="Xuất thân từ gia tộc bị diệt môn..."/>
                                        <TextareaField label="Mối quan hệ với người chơi" id={`npc-player-rel-${npc.id}`} value={npc.playerRelation} onChange={e => handleNpcChange(npc.id, 'playerRelation', e.target.value)} rows={2} placeholder="Huynh đệ, kẻ thù..."/>
                                        <TextareaField label="Thiết lập đặc biệt" id={`npc-special-${npc.id}`} value={npc.specialSetting} onChange={e => handleNpcChange(npc.id, 'specialSetting', e.target.value)} rows={2} placeholder="Miễn tử, có bí mật lớn..."/>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    <Button onClick={handleAddNpc} variant="secondary" className="w-full">+ Thêm NPC</Button>
                </div>
            </div>
             <style>{`
                @keyframes fade-in-fast {
                    from { opacity: 0; transform: translateY(-5px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-fast {
                    animation: fade-in-fast 0.3s ease-out forwards;
                }
            `}</style>
        </FormSection>
    );
};

export default InitialEntitiesForm;