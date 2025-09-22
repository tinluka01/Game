import React from 'react';
import { WorldCreationState, NarrativePerspective } from '../../types';
import FormSection from './FormSection';
import InputField from '../ui/InputField';
import TextareaField from '../ui/TextareaField';
import ToggleSwitch from '../ui/ToggleSwitch';
import { useSettings } from '../../hooks/useSettings';
import { SparklesIcon } from '../icons/SparklesIcon';
import * as WorldCreationService from '../../services/WorldCreationService';
import Button from '../ui/Button';

interface WorldInfoFormProps {
    state: WorldCreationState;
    setState: React.Dispatch<React.SetStateAction<WorldCreationState>>;
    settingsHook: ReturnType<typeof useSettings>;
    isGenerating: boolean;
    setIsGenerating: (isGenerating: boolean) => void;
}

const perspectiveDescriptions: Record<NarrativePerspective, { title: string; text: string; special?: string }> = {
  'Nhãn Quan Toàn Tri': {
    title: 'Nhãn Quan Toàn Tri (Khuyến khích)',
    text: 'Bạn sẽ theo chân nhân vật chính (ngôi thứ ba giới hạn), nhưng đôi khi, AI sẽ hé lộ những "cảnh cắt" đặc biệt về các sự kiện, suy nghĩ và bí mật mà nhân vật của bạn không hề hay biết, tạo ra sự kịch tính và chiều sâu cho cốt truyện.',
    special: 'Các "cảnh cắt" này sẽ được hiển thị trong một khung riêng biệt với biểu tượng con mắt (👁️) để bạn dễ dàng nhận ra.',
  },
  'Ngôi thứ ba Giới hạn': {
    title: 'Ngôi thứ ba Giới hạn',
    text: 'Câu chuyện được kể qua góc nhìn của nhân vật chính. Bạn chỉ biết những gì nhân vật của bạn biết, thấy, và cảm nhận. Một trải nghiệm nhập vai cổ điển.',
  },
  'Ngôi thứ hai': {
    title: 'Ngôi thứ hai',
    text: 'AI sẽ kể chuyện trực tiếp với bạn, sử dụng đại từ "Bạn". Đây là lối kể chuyện nhập vai sâu, khiến bạn cảm thấy mình thực sự là nhân vật chính.',
  },
  'Ngôi thứ ba Toàn tri': {
    title: 'Ngôi thứ ba Toàn tri (Cũ)',
    text: 'Người kể chuyện biết mọi thứ. AI có thể mô tả suy nghĩ và hành động của bất kỳ nhân vật nào, ở bất kỳ đâu, và lồng ghép chúng trực tiếp vào dòng tự sự chính.',
  },
};

const getNsfwIntensityLabel = (level: number): string => {
    if (level <= 3) return 'Thấp';
    if (level <= 7) return 'Trung bình';
    if (level <= 9) return 'Cao';
    return 'Siêu Cao';
};


const WorldInfoForm: React.FC<WorldInfoFormProps> = ({ state, setState, settingsHook, isGenerating, setIsGenerating }) => {
    const { geminiService } = settingsHook;

    const handleGenericGenerate = async (
        field: keyof WorldCreationState | 'customNsfwStyle',
        generator: (currentState: any, geminiService: any) => Promise<string>,
        preconditionCheck?: () => boolean,
        preconditionMessage?: string
    ) => {
        if (!geminiService || isGenerating) return;
        if (preconditionCheck && !preconditionCheck()) {
            alert(preconditionMessage || "Vui lòng hoàn thành các trường cần thiết trước.");
            return;
        }
        setIsGenerating(true);
        try {
            const result = await generator(state, geminiService);
            setState(s => ({ ...s, [field]: result }));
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
    
    const currentDescription = perspectiveDescriptions[state.narrativePerspective];

    return (
        <FormSection title="Thông Tin Vị Diện" description="Đặt nền móng cho thế giới mà bạn sắp thống trị.">
            <div className="relative">
                <InputField
                    label="Thể loại Vị Diện"
                    id="genre"
                    placeholder="VD: Tiên hiệp, Đô thị dị năng, Huyền huyễn, Vô hạn lưu, Hệ thống lưu..."
                    value={state.genre}
                    onChange={e => setState(s => ({ ...s, genre: e.target.value }))}
                />
                <button 
                    onClick={() => handleGenericGenerate('genre', (s, g) => WorldCreationService.generateGenre(g, s.isNsfw))} 
                    disabled={isGenerating} 
                    className="absolute right-1 bottom-1.5 p-1.5 text-yellow-400 hover:text-yellow-200 hover:bg-yellow-500/20 rounded-full transition-colors"
                >
                    <SparklesIcon isLoading={isGenerating} />
                </button>
            </div>
            <div>
                <label htmlFor="narrative-perspective" className="block text-sm font-medium text-[#e8dff5] mb-2">Ngôi kể</label>
                <select
                    id="narrative-perspective"
                    value={state.narrativePerspective}
                    onChange={e => setState(s => ({ ...s, narrativePerspective: e.target.value as NarrativePerspective }))}
                    className="w-full px-4 py-3 bg-[#120c18] border-2 border-[#3a2d47] rounded-lg text-white placeholder:text-[#a08cb6]/50 focus:outline-none focus:ring-2 focus:ring-[#e02585] focus:border-[#e02585] transition-all"
                >
                    <option value="Nhãn Quan Toàn Tri">Nhãn Quan Toàn Tri (Mặc định)</option>
                    <option value="Ngôi thứ ba Giới hạn">Ngôi thứ ba Giới hạn</option>
                    <option value="Ngôi thứ hai">Ngôi thứ hai</option>
                    <option value="Ngôi thứ ba Toàn tri">Ngôi thứ ba Toàn tri (Cũ)</option>
                </select>
                {currentDescription && (
                    <div className="mt-3 p-3 bg-black/20 rounded-lg border border-[#e02585]/30 transition-all duration-300 animate-fade-in-fast">
                        <p className="text-sm font-semibold text-[#e02585]">{currentDescription.title}</p>
                        <p className="text-xs text-gray-300 mt-1">{currentDescription.text}</p>
                        {currentDescription.special && (
                            <p className="text-xs text-amber-300 mt-2 font-bold">[ĐIỂM ĐẶC BIỆT] {currentDescription.special}</p>
                        )}
                    </div>
                )}
            </div>
            <div>
                <TextareaField
                    label="Mô tả Bối Cảnh"
                    id="description"
                    placeholder="Mô tả chi tiết về bối cảnh, lịch sử, các thế lực chính... hoặc để AI hỗ trợ."
                    value={state.description}
                    onChange={e => setState(s => ({ ...s, description: e.target.value }))}
                    rows={5}
                />
                 <div className="mt-2 flex justify-end">
                    <Button
                        onClick={() => handleGenericGenerate(
                            'description',
                            WorldCreationService.generateDescription,
                            () => !!state.genre || !!state.description.trim(),
                            "Vui lòng nhập Thể loại Vị Diện hoặc Mô tả Bối Cảnh trước khi tạo."
                        )}
                        disabled={isGenerating}
                        variant="secondary"
                        className="!py-2 !px-4 !text-sm !w-auto inline-flex items-center gap-2"
                    >
                        <SparklesIcon isLoading={isGenerating} />
                        <span>{isGenerating ? 'Đang sáng tạo...' : 'AI Hỗ trợ Bối cảnh'}</span>
                    </Button>
                </div>
            </div>
            <ToggleSwitch
                label="Chế độ 18+ (NSFW)"
                id="nsfw-toggle"
                enabled={state.isNsfw}
                setEnabled={enabled => setState(s => ({ ...s, isNsfw: enabled, isAdvancedNsfw: enabled ? s.isAdvancedNsfw : false }))}
                description="Cốt truyện sẽ chứa các tình huống và mô tả tình dục không che đậy."
            />
            <div className={`pl-6 border-l-2 ${state.isNsfw ? 'border-[#e02585]' : 'border-gray-700'} transition-colors duration-500`}>
                 <ToggleSwitch
                    label="Chế độ 18+ Nâng Cao"
                    id="advanced-nsfw-toggle"
                    enabled={state.isAdvancedNsfw}
                    setEnabled={enabled => setState(s => ({ ...s, isAdvancedNsfw: enabled }))}
                    description="Kiểm soát tần suất và tùy chỉnh phong cách mô tả 18+."
                />
                {state.isAdvancedNsfw && (
                    <div className="mt-4 space-y-4 animate-fade-in-fast">
                        <div>
                            <label htmlFor="nsfw-intensity" className="block text-sm font-medium text-[#e8dff5] mb-2">
                                Tần suất 18+: <span className="font-bold text-white">{state.nsfwIntensity}</span> ({getNsfwIntensityLabel(state.nsfwIntensity)})
                            </label>
                            <input
                                id="nsfw-intensity"
                                type="range"
                                min="1"
                                max="10"
                                value={state.nsfwIntensity}
                                onChange={e => setState(s => ({ ...s, nsfwIntensity: parseInt(e.target.value, 10) }))}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer range-thumb"
                            />
                        </div>
                         <ToggleSwitch
                            label="Tùy chọn phong cách Khiêu Dâm 18+"
                            id="custom-style-toggle"
                            enabled={state.useCustomNsfwStyle}
                            setEnabled={enabled => setState(s => ({ ...s, useCustomNsfwStyle: enabled }))}
                            description="Bật để tùy chỉnh hoặc để AI tinh chỉnh văn phong 18+."
                        />
                        {state.useCustomNsfwStyle && (
                             <div>
                                <TextareaField
                                    label="Văn phong 18+ tùy chỉnh"
                                    id="custom-nsfw-style"
                                    placeholder="Mô tả phong cách bạn muốn AI tuân theo..."
                                    value={state.customNsfwStyle}
                                    onChange={e => setState(s => ({ ...s, customNsfwStyle: e.target.value }))}
                                    rows={8}
                                />
                                <div className="mt-2 flex justify-end">
                                    <Button 
                                        onClick={() => handleGenericGenerate(
                                            'customNsfwStyle', 
                                            (s, g) => WorldCreationService.refineNsfwStyle(s.customNsfwStyle, g),
                                            () => !!state.customNsfwStyle.trim(),
                                            "Vui lòng nhập văn bản phong cách để AI tinh chỉnh."
                                        )} 
                                        disabled={isGenerating} 
                                        variant="secondary" 
                                        className="!py-2 !px-4 !text-sm !w-auto inline-flex items-center gap-2"
                                    >
                                        <SparklesIcon isLoading={isGenerating} />
                                        <span>{isGenerating ? 'Đang tinh chỉnh...' : 'AI Tinh chỉnh Phong cách'}</span>
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
            <style>{`
                .range-thumb::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    appearance: none;
                    width: 20px;
                    height: 20px;
                    background: #e02585;
                    cursor: pointer;
                    border-radius: 50%;
                    box-shadow: 0 0 5px #e02585, 0 0 10px #e02585;
                }
                .range-thumb::-moz-range-thumb {
                    width: 20px;
                    height: 20px;
                    background: #e02585;
                    cursor: pointer;
                    border-radius: 50%;
                    border: none;
                     box-shadow: 0 0 5px #e02585, 0 0 10px #e02585;
                }
            `}</style>
        </FormSection>
    )
}

export default WorldInfoForm;