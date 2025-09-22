import React from 'react';
import { WorldCreationState, GoldenFingerType, GoldenFinger } from '../../types';
import { useSettings } from '../../hooks/useSettings';
import FormSection from './FormSection';
import ToggleSwitch from '../ui/ToggleSwitch';
import InputField from '../ui/InputField';
import TextareaField from '../ui/TextareaField';
import Button from '../ui/Button';
import { SparklesIcon } from '../icons/SparklesIcon';
import * as WorldCreationService from '../../services/WorldCreationService';

interface GoldenFingerFormProps {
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

const goldenFingerTypes: GoldenFingerType[] = ['AI Tự Chọn', 'Vật Phẩm', 'Thiên Phú', 'Thần Khí', 'Hệ Thống', 'Kỹ Năng', 'Khác'];

const GoldenFingerForm: React.FC<GoldenFingerFormProps> = ({ state, setState, settingsHook, isGenerating, setIsGenerating }) => {
    const { geminiService } = settingsHook;

    const handleGfChange = (id: string, field: keyof Omit<GoldenFinger, 'id'>, value: any) => {
        setState(s => ({
            ...s,
            goldenFingers: s.goldenFingers.map(gf =>
                gf.id === id ? { ...gf, [field]: value } : gf
            ),
        }));
    };

    const handleAddGf = () => {
        const newGf: GoldenFinger = {
            id: `gf_${Date.now()}`,
            enabled: true,
            type: 'AI Tự Chọn',
            name: '',
            description: '',
        };
        setState(s => ({ ...s, goldenFingers: [...s.goldenFingers, newGf] }));
    };

    const handleRemoveGf = (id: string) => {
        setState(s => ({ ...s, goldenFingers: s.goldenFingers.filter(gf => gf.id !== id) }));
    };

    const handleGenerateGfComponent = async (id: string, type: 'name' | 'description') => {
        if (!geminiService || isGenerating) return;
        const gf = state.goldenFingers.find(g => g.id === id);
        if (!gf) return;

        if (gf.type === 'AI Tự Chọn') {
            alert("Không thể tạo tự động cho loại 'AI Tự Chọn'. Vui lòng chọn một loại khác.");
            return;
        }

        setIsGenerating(true);
        try {
            let result: string;
            if (type === 'name') {
                result = await WorldCreationService.generateGoldenFingerName(state, gf.type, geminiService);
            } else {
                result = await WorldCreationService.generateGoldenFingerDescription(state, gf.type, geminiService);
            }
            handleGfChange(id, type, result);
        } catch (error: any) {
            let errorMessage = error.message || 'Lỗi không xác định';
            if (errorMessage.includes("429") && errorMessage.includes("RESOURCE_EXHAUSTED")) {
                errorMessage = "Bạn đã gửi quá nhiều yêu cầu trong một thời gian ngắn. Vui lòng chờ một lát rồi thử lại.";
            }
            alert(`Đã xảy ra lỗi khi tạo ${type === 'name' ? 'tên' : 'mô tả'}: ${errorMessage}`);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <FormSection title="Bàn Tay Vàng" description="Thiết lập lợi thế khởi đầu đặc biệt cho nhân vật.">
            <div className="space-y-3">
                {state.goldenFingers.map((gf, index) => (
                    <div key={gf.id} className="p-4 bg-black/20 rounded-lg border border-[#3a2d47]/50 space-y-4">
                        <div className="flex justify-between items-start">
                            <div className="flex-grow">
                                <ToggleSwitch
                                    id={`gf-enabled-${gf.id}`}
                                    label={`Bàn Tay Vàng #${index + 1}${gf.type !== 'AI Tự Chọn' ? ` (${gf.type})` : ''}`}
                                    description="Bật/Tắt lợi thế này."
                                    enabled={gf.enabled}
                                    setEnabled={enabled => handleGfChange(gf.id, 'enabled', enabled)}
                                />
                            </div>
                            {state.goldenFingers.length > 1 && (
                                <button
                                    onClick={() => handleRemoveGf(gf.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors flex-shrink-0"
                                >
                                    <TrashIcon />
                                </button>
                            )}
                        </div>

                        <div className={`space-y-4 transition-opacity duration-300 ${gf.enabled ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                            <div>
                                <label htmlFor={`gf-type-${gf.id}`} className="block text-sm font-medium text-[#e8dff5] mb-2">Loại Bàn Tay Vàng</label>
                                <select
                                    id={`gf-type-${gf.id}`}
                                    value={gf.type}
                                    onChange={e => handleGfChange(gf.id, 'type', e.target.value as GoldenFingerType)}
                                    className="w-full px-4 py-3 bg-[#120c18] border-2 border-[#3a2d47] rounded-lg text-white"
                                >
                                    {goldenFingerTypes.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                            {gf.type !== 'AI Tự Chọn' && (
                                <div className="animate-fade-in-fast space-y-4">
                                    <div className="relative">
                                        <InputField
                                            id={`gf-name-${gf.id}`}
                                            label="Tên Bàn Tay Vàng"
                                            placeholder="VD: Hệ Thống Chinh Phạt Vạn Giới"
                                            value={gf.name}
                                            onChange={e => handleGfChange(gf.id, 'name', e.target.value)}
                                        />
                                        <button onClick={() => handleGenerateGfComponent(gf.id, 'name')} disabled={isGenerating} className="absolute right-1 bottom-1.5 p-1.5 text-yellow-400 hover:text-yellow-200 hover:bg-yellow-500/20 rounded-full transition-colors">
                                            <SparklesIcon isLoading={isGenerating} />
                                        </button>
                                    </div>
                                    <div className="relative">
                                        <TextareaField
                                            id={`gf-desc-${gf.id}`}
                                            label="Mô tả"
                                            placeholder="Mô tả chi tiết về Bàn Tay Vàng..."
                                            value={gf.description}
                                            onChange={e => handleGfChange(gf.id, 'description', e.target.value)}
                                            rows={3}
                                        />
                                         <button onClick={() => handleGenerateGfComponent(gf.id, 'description')} disabled={isGenerating} className="absolute right-3 bottom-3 p-1.5 text-yellow-400 hover:text-yellow-200 hover:bg-yellow-500/20 rounded-full transition-colors">
                                            <SparklesIcon isLoading={isGenerating} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                 <Button onClick={handleAddGf} variant="secondary" className="w-full">
                    + Thêm Bàn Tay Vàng
                 </Button>
            </div>
             <style>{`
                @keyframes fade-in-fast {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in-fast {
                    animation: fade-in-fast 0.3s ease-out forwards;
                }
            `}</style>
        </FormSection>
    );
};

export default GoldenFingerForm;