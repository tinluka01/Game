import React from 'react';
import { WorldCreationState } from '../../types';
import FormSection from './FormSection';
import InputField from '../ui/InputField';
import TextareaField from '../ui/TextareaField';
import { useSettings } from '../../hooks/useSettings';
import { SparklesIcon } from '../icons/SparklesIcon';
import Button from '../ui/Button';
import * as WorldCreationService from '../../services/WorldCreationService';

interface CharacterInfoFormProps {
    state: WorldCreationState;
    setState: React.Dispatch<React.SetStateAction<WorldCreationState>>;
    settingsHook: ReturnType<typeof useSettings>;
    isGenerating: boolean;
    setIsGenerating: (isGenerating: boolean) => void;
}

const CharacterInfoForm: React.FC<CharacterInfoFormProps> = ({ state, setState, settingsHook, isGenerating, setIsGenerating }) => {
    const { geminiService } = settingsHook;
    
    const handleCharacterChange = (field: keyof WorldCreationState['character'], value: any) => {
        setState(s => ({ ...s, character: { ...s.character, [field]: value } }));
    };

    const handleGenerateWithAI = async (
        field: keyof WorldCreationState['character'],
        generator: (currentState: WorldCreationState, geminiService: any) => Promise<string>,
        precondition?: () => boolean,
        preconditionMessage?: string
    ) => {
        if (!geminiService || isGenerating) return;
        if (precondition && !precondition()) {
            alert(preconditionMessage || "Vui lòng hoàn thành các trường cần thiết trước.");
            return;
        }

        setIsGenerating(true);
        try {
            const result = await generator(state, geminiService);
            handleCharacterChange(field, result);
        } catch (e: any) {
             let errorMessage = e.message || 'Lỗi không xác định';
             if (errorMessage.includes("429") && errorMessage.includes("RESOURCE_EXHAUSTED")) {
                 errorMessage = "Bạn đã gửi quá nhiều yêu cầu trong một thời gian ngắn. Vui lòng chờ một lát rồi thử lại.";
             }
             alert(`Lỗi khi tạo ${field}: ${errorMessage}`);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <FormSection title="Thông Tin Nhân Vật" description="Kiến tạo linh hồn sẽ khuấy đảo vị diện này.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative">
                    <InputField
                        label="Tên Nhân Vật"
                        id="char-name"
                        placeholder="Tên gọi của bạn"
                        value={state.character.name}
                        onChange={e => handleCharacterChange('name', e.target.value)}
                    />
                     <button onClick={() => handleGenerateWithAI('name', WorldCreationService.generateCharacterName)} disabled={isGenerating} className="absolute right-1 bottom-1.5 p-1.5 text-yellow-400 hover:text-yellow-200 hover:bg-yellow-500/20 rounded-full transition-colors">
                        <SparklesIcon isLoading={isGenerating} />
                    </button>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-[#e8dff5] mb-2">Giới tính</label>
                    <div className="flex flex-wrap gap-x-6 gap-y-3">
                        {['Nam', 'Nữ', 'Tự định nghĩa'].map(g => (
                            <label key={g} className="flex items-center cursor-pointer">
                                <input
                                    type="radio"
                                    name="gender"
                                    value={g}
                                    checked={state.character.gender === g}
                                    onChange={() => handleCharacterChange('gender', g)}
                                    className="h-4 w-4 text-[#e02585] bg-[#120c18] border-[#3a2d47] focus:ring-[#e02585] focus:ring-offset-[#1d1526]"
                                />
                                <span className="ml-2 text-sm text-[#e8dff5]">{g}</span>
                            </label>
                        ))}
                    </div>
                    {state.character.gender === 'Tự định nghĩa' && (
                        <div className="mt-3">
                            <InputField
                                id="custom-gender"
                                placeholder="Nhập giới tính của bạn"
                                value={state.character.customGender}
                                onChange={e => handleCharacterChange('customGender', e.target.value)}
                            />
                        </div>
                    )}
                </div>
            </div>

            <div className="relative">
                <InputField
                    label="Tính cách"
                    id="char-personality"
                    placeholder="Lạnh lùng, tà ác, dâm đãng, chính nghĩa..."
                    value={state.character.personality}
                    onChange={e => handleCharacterChange('personality', e.target.value)}
                />
                 <button onClick={() => handleGenerateWithAI('personality', WorldCreationService.generateCharacterPersonality)} disabled={isGenerating} className="absolute right-1 bottom-1.5 p-1.5 text-yellow-400 hover:text-yellow-200 hover:bg-yellow-500/20 rounded-full transition-colors">
                    <SparklesIcon isLoading={isGenerating} />
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                    <label htmlFor="char-nhan-sac" className="block text-sm font-medium text-[#e8dff5] mb-2">Nhan Sắc ({state.character.nhanSac})</label>
                    <input id="char-nhan-sac" type="range" min="0" max="100" value={state.character.nhanSac} onChange={e => handleCharacterChange('nhanSac', parseInt(e.target.value, 10))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer range-thumb"/>
                </div>
                 <div>
                    <label htmlFor="char-mi-luc" className="block text-sm font-medium text-[#e8dff5] mb-2">Mị Lực ({state.character.miLuc})</label>
                    <input id="char-mi-luc" type="range" min="0" max="100" value={state.character.miLuc} onChange={e => handleCharacterChange('miLuc', parseInt(e.target.value, 10))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer range-thumb"/>
                </div>
                <InputField
                    label="Vận Khí"
                    id="char-van-khi"
                    type="number"
                    placeholder="VD: 50"
                    value={state.character.vanKhi}
                    onChange={e => handleCharacterChange('vanKhi', parseInt(e.target.value, 10) || 0)}
                />
            </div>
            
            <div className="relative">
                <TextareaField
                    label="Ngoại Hình"
                    id="char-ngoai-hinh"
                    placeholder="Mô tả chi tiết vẻ đẹp, tóc, dáng người, chiều cao, khuôn mặt, size ngực..."
                    value={state.character.ngoaiHinh}
                    onChange={e => handleCharacterChange('ngoaiHinh', e.target.value)}
                    rows={3}
                />
                 <button onClick={() => handleGenerateWithAI('ngoaiHinh', WorldCreationService.generateCharacterAppearance)} disabled={isGenerating} className="absolute right-3 bottom-3 p-1.5 text-yellow-400 hover:text-yellow-200 hover:bg-yellow-500/20 rounded-full transition-colors">
                    <SparklesIcon isLoading={isGenerating} />
                </button>
            </div>


            <div>
                <TextareaField
                    label="Tiểu sử"
                    id="char-bio"
                    placeholder="Nguồn gốc, quá khứ, mục tiêu của nhân vật... hoặc để AI hỗ trợ."
                    value={state.character.biography}
                    onChange={e => handleCharacterChange('biography', e.target.value)}
                    rows={5}
                />
                 <div className="mt-2 flex justify-end">
                    <Button
                        onClick={() => handleGenerateWithAI(
                            'biography', 
                            WorldCreationService.generateBiography,
                            () => !!state.description,
                            "Vui lòng tạo mô tả bối cảnh thế giới trước khi tạo tiểu sử."
                        )}
                        disabled={isGenerating}
                        variant="secondary"
                        className="!py-2 !px-4 !text-sm !w-auto inline-flex items-center gap-2"
                    >
                        <SparklesIcon isLoading={isGenerating} />
                        <span>{isGenerating ? 'Đang sáng tạo...' : 'AI Hỗ trợ Tiểu sử'}</span>
                    </Button>
                </div>
            </div>
            <style>{`
                 .range-thumb::-webkit-slider-thumb {
                    -webkit-appearance: none; appearance: none;
                    width: 20px; height: 20px;
                    background: #e02585; cursor: pointer;
                    border-radius: 50%;
                    box-shadow: 0 0 5px #e02585, 0 0 10px #e02585;
                }
                .range-thumb::-moz-range-thumb {
                    width: 20px; height: 20px;
                    background: #e02585; cursor: pointer;
                    border-radius: 50%; border: none;
                    box-shadow: 0 0 5px #e02585, 0 0 10px #e02585;
                }
            `}</style>
        </FormSection>
    )
}

export default CharacterInfoForm;