import React, { useState } from 'react';
import { WorldCreationState, CharacterSkillInput } from '../../types';
import { useSettings } from '../../hooks/useSettings';
import FormSection from './FormSection';
import InputField from '../ui/InputField';
import TextareaField from '../ui/TextareaField';
import Button from '../ui/Button';
import { SparklesIcon } from '../icons/SparklesIcon';
import * as WorldCreationService from '../../services/WorldCreationService';

interface SkillsFormProps {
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

const SkillsForm: React.FC<SkillsFormProps> = ({ state, setState, settingsHook, isGenerating, setIsGenerating }) => {
    const [expandedSkills, setExpandedSkills] = useState<Set<string>>(new Set());
    const { geminiService } = settingsHook;
    
    const handleSkillsChange = (newSkills: CharacterSkillInput[]) => {
        setState(s => ({ ...s, skills: newSkills }));
    };

    const handleAddSkill = () => {
        const newSkill: CharacterSkillInput = {
            id: Date.now().toString(),
            name: '',
            description: '',
            effect: '',
        };
        handleSkillsChange([...state.skills, newSkill]);
        setExpandedSkills(prev => new Set(prev).add(newSkill.id));
    };

    const handleRemoveSkill = (id: string) => {
        handleSkillsChange(state.skills.filter(s => s.id !== id));
        setExpandedSkills(prev => {
            const newSet = new Set(prev);
            newSet.delete(id);
            return newSet;
        });
    };

    const handleSkillChange = (id: string, field: keyof Omit<CharacterSkillInput, 'id'>, value: string) => {
        const newSkills = state.skills.map(s => 
            s.id === id ? { ...s, [field]: value } : s
        );
        handleSkillsChange(newSkills);
    };

    const toggleExpandSkill = (id: string) => {
        setExpandedSkills(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const handleGenerateSkillComponent = async (id: string, type: 'description' | 'effect') => {
        if (!geminiService || isGenerating) return;
        const skill = state.skills.find(s => s.id === id);
        if (!skill || !skill.name) {
            alert("Vui lòng nhập Tên Kỹ năng trước.");
            return;
        }

        setIsGenerating(true);
        try {
            const result = await WorldCreationService.generateSkillComponent(state, skill, type, geminiService);
            handleSkillChange(id, type, result);
        } catch (error: any) {
            let errorMessage = error.message || 'Lỗi không xác định';
            if (errorMessage.includes("429") && errorMessage.includes("RESOURCE_EXHAUSTED")) {
                errorMessage = "Bạn đã gửi quá nhiều yêu cầu trong một thời gian ngắn. Vui lòng chờ một lát rồi thử lại.";
            }
            alert(`Đã xảy ra lỗi khi tạo ${type === 'description' ? 'mô tả' : 'hiệu quả'}: ${errorMessage}`);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <FormSection title="Kỹ Năng" description="Định nghĩa các công pháp, võ kỹ, hoặc năng lực khác cho nhân vật.">
             <div className="space-y-3">
                {state.skills.map((skill) => {
                    const isExpanded = expandedSkills.has(skill.id);
                    return (
                        <div key={skill.id} className="bg-black/20 rounded-lg border border-[#3a2d47]/50 overflow-hidden transition-all">
                            <div className="flex items-center p-3">
                                <div className="flex-grow min-w-0">
                                    <InputField
                                        id={`skill-name-${skill.id}`}
                                        placeholder="Tên kỹ năng (VD: Vạn Kiếm Quy Tông)"
                                        value={skill.name}
                                        onChange={e => handleSkillChange(skill.id, 'name', e.target.value)}
                                        className="!py-1 !px-2 text-base font-semibold"
                                    />
                                </div>
                                <div className="flex items-center gap-1 ml-2">
                                    <button onClick={() => handleRemoveSkill(skill.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"><TrashIcon /></button>
                                    <button onClick={() => toggleExpandSkill(skill.id)} className="p-1.5 text-gray-400 hover:text-white rounded-full transition-colors"><ChevronIcon isExpanded={isExpanded} /></button>
                                </div>
                            </div>
                            {isExpanded && (
                                <div className="px-3 pb-3 border-t border-[#3a2d47] space-y-4 animate-fade-in-fast">
                                    <div>
                                        <TextareaField
                                            id={`skill-desc-${skill.id}`}
                                            label="Mô tả kỹ năng"
                                            placeholder="Mô tả ngắn gọn về bản chất kỹ năng. Có thể để AI hỗ trợ."
                                            value={skill.description}
                                            onChange={e => handleSkillChange(skill.id, 'description', e.target.value)}
                                            rows={3}
                                        />
                                        <div className="mt-2 flex justify-end">
                                            <Button onClick={() => handleGenerateSkillComponent(skill.id, 'description')} disabled={isGenerating} variant="secondary" className="!py-1.5 !px-3 !text-xs !w-auto inline-flex items-center gap-2"><SparklesIcon isLoading={isGenerating} /><span>AI Hỗ trợ</span></Button>
                                        </div>
                                    </div>
                                     <div>
                                        <TextareaField
                                            id={`skill-effect-${skill.id}`}
                                            label="Hiệu quả kỹ năng"
                                            placeholder="Mô tả hiệu quả cụ thể, cơ chế game. Có thể để AI hỗ trợ."
                                            value={skill.effect}
                                            onChange={e => handleSkillChange(skill.id, 'effect', e.target.value)}
                                            rows={3}
                                        />
                                        <div className="mt-2 flex justify-end">
                                             <Button onClick={() => handleGenerateSkillComponent(skill.id, 'effect')} disabled={isGenerating} variant="secondary" className="!py-1.5 !px-3 !text-xs !w-auto inline-flex items-center gap-2"><SparklesIcon isLoading={isGenerating} /><span>AI Hỗ trợ</span></Button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
                <Button onClick={handleAddSkill} variant="secondary" className="w-full">+ Thêm Kỹ Năng</Button>
            </div>
        </FormSection>
    );
};

export default SkillsForm;