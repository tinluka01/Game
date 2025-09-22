import React, { useState, useRef } from 'react';
import { useSettings } from '../../hooks/useSettings';
import Button from '../ui/Button';
import WorldInfoForm from '../world-creator/WorldInfoForm';
import CharacterInfoForm from '../world-creator/CharacterInfoForm';
import { WorldCreationState, ProgressionSystemLevel } from '../../types';
import * as WorldPresetService from '../../services/WorldPresetService';
import * as WorldCreationService from '../../services/WorldCreationService';
import InitialEntitiesForm from '../world-creator/InitialEntitiesForm';
import GoldenFingerForm from '../world-creator/GoldenFingerForm';
import SkillsForm from '../world-creator/SkillsForm';
import { SparklesIcon } from '../icons/SparklesIcon';
import FormSection from '../world-creator/FormSection';
import TextareaField from '../ui/TextareaField';
// FIX: Import NSFW_CORE_RULES from the centralized prompts file.
import { NSFW_CORE_RULES } from '../../services/prompt-engineering/corePrompts';

// FIX: The defaultNsfwStyle constant has been moved to a shared prompts file to resolve import errors.
const getInitialState = (): WorldCreationState => ({
    genre: '',
    description: '',
    isNsfw: true,
    isAdvancedNsfw: false,
    nsfwIntensity: 5,
    useCustomNsfwStyle: false,
    customNsfwStyle: NSFW_CORE_RULES,
    narrativePerspective: 'Nhãn Quan Toàn Tri',
    cultivationDifficulty: 'Thường',
    character: {
        name: '',
        gender: 'Nam',
        customGender: '',
        personality: '',
        biography: '',
        nhanSac: 80,
        miLuc: 80,
        vanKhi: 50,
        ngoaiHinh: '',
    },
    goldenFingers: [{
        id: `gf_${Date.now()}`,
        enabled: true,
        type: 'AI Tự Chọn',
        name: '',
        description: '',
    }],
    skills: [],
    cultivationSystem: [],
    rankSystem: [],
    initialFactions: [],
    initialNpcs: [],
    worldRules: [],
    worldKnowledge: [],
});


interface WorldCreatorScreenProps {
  onBackToMenu: () => void;
  onWorldCreated: (state: WorldCreationState) => void;
  settingsHook: ReturnType<typeof useSettings>;
}

interface ProgressionSystemsFormProps {
    state: WorldCreationState;
    setState: React.Dispatch<React.SetStateAction<WorldCreationState>>;
    settingsHook: ReturnType<typeof useSettings>;
    isGenerating: boolean;
    setIsGenerating: (isGenerating: boolean) => void;
}

const ProgressionSystemsForm: React.FC<ProgressionSystemsFormProps> = ({ state, setState, settingsHook, isGenerating, setIsGenerating }) => {
    const { geminiService } = settingsHook;

    const handleSystemChange = (system: 'cultivationSystem' | 'rankSystem', value: string) => {
        try {
            const parsed = JSON.parse(value);
            if (Array.isArray(parsed)) {
                setState(s => ({ ...s, [system]: parsed }));
            }
        } catch (e) {
            // If JSON is invalid, just update the string for now
            const tempState = { ...state, [system]: value };
            // This is a bit of a hack to store invalid JSON as a string temporarily
            (tempState as any)[system] = value;
            setState(tempState as WorldCreationState);
        }
    };

    const formatSystemForDisplay = (system: ProgressionSystemLevel[] | string): string => {
        if (typeof system === 'string') return system; // Show invalid JSON string
        return JSON.stringify(system, null, 2);
    };

    const handleGenerateSystem = async (system: 'cultivationSystem' | 'rankSystem') => {
        if (!geminiService || isGenerating) return;
        setIsGenerating(true);
        try {
            let newSystem: ProgressionSystemLevel[];
            if (system === 'cultivationSystem') {
                newSystem = await WorldCreationService.generateCultivationSystem(state, geminiService);
            } else {
                newSystem = await WorldCreationService.generateRankSystem(state, geminiService);
            }
            setState(s => ({ ...s, [system]: newSystem }));
        } catch (e: any) {
            let errorMessage = e.message || 'Lỗi không xác định';
            if (errorMessage.includes("429") && errorMessage.includes("RESOURCE_EXHAUSTED")) {
                errorMessage = "Bạn đã gửi quá nhiều yêu cầu trong một thời gian ngắn. Vui lòng chờ một lát rồi thử lại.";
            }
            alert(`Lỗi tạo hệ thống: ${errorMessage}`);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <FormSection title="Hệ Thống Tiến Trình" description="AI sẽ tự động tạo ra các hệ thống này dựa trên Thể loại. Bạn có thể chỉnh sửa nếu muốn.">
            <div>
                <TextareaField
                    label="Hệ Thống Tu Luyện / Cấp Độ"
                    id="cultivation-system"
                    placeholder="VD: Luyện Khí -> Trúc Cơ -> Kim Đan..."
                    value={formatSystemForDisplay(state.cultivationSystem)}
                    onChange={e => handleSystemChange('cultivationSystem', e.target.value)}
                    rows={6}
                />
                <div className="mt-2 flex justify-end">
                    <Button onClick={() => handleGenerateSystem('cultivationSystem')} disabled={isGenerating} variant="secondary" className="!py-1.5 !px-3 !text-xs !w-auto inline-flex items-center gap-2">
                        <SparklesIcon isLoading={isGenerating} /> <span>AI Hỗ trợ</span>
                    </Button>
                </div>
            </div>
            <div>
                <TextareaField
                    label="Hệ Thống Phẩm Cấp (Vật phẩm, Kỹ năng...)"
                    id="rank-system"
                    placeholder="VD: Phàm phẩm -> Linh phẩm -> Tiên phẩm..."
                    value={formatSystemForDisplay(state.rankSystem)}
                    onChange={e => handleSystemChange('rankSystem', e.target.value)}
                    rows={6}
                />
                <div className="mt-2 flex justify-end">
                    <Button onClick={() => handleGenerateSystem('rankSystem')} disabled={isGenerating} variant="secondary" className="!py-1.5 !px-3 !text-xs !w-auto inline-flex items-center gap-2">
                        <SparklesIcon isLoading={isGenerating} /> <span>AI Hỗ trợ</span>
                    </Button>
                </div>
            </div>
        </FormSection>
    );
};


const WorldCreatorScreen: React.FC<WorldCreatorScreenProps> = ({ onBackToMenu, onWorldCreated, settingsHook }) => {
  const [state, setState] = useState<WorldCreationState>(getInitialState());
  const [isGenerating, setIsGenerating] = useState(false);
  const { geminiService } = settingsHook;

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateWorld = () => {
    // Final validation before creating world
    const finalState = { ...state };
    if (typeof finalState.cultivationSystem === 'string') {
        try {
            finalState.cultivationSystem = JSON.parse(finalState.cultivationSystem);
        } catch {
            alert("Hệ Thống Tu Luyện chứa JSON không hợp lệ. Vui lòng sửa lại.");
            return;
        }
    }
     if (typeof finalState.rankSystem === 'string') {
        try {
            finalState.rankSystem = JSON.parse(finalState.rankSystem);
        } catch {
            alert("Hệ Thống Phẩm Cấp chứa JSON không hợp lệ. Vui lòng sửa lại.");
            return;
        }
    }
    onWorldCreated(finalState);
  };

  const handleSavePreset = () => {
    WorldPresetService.savePresetToFile(state);
  };

  const triggerFileLoad = () => {
    fileInputRef.current?.click();
  };

  const handleFullAutoGenerate = async () => {
      if (!geminiService || isGenerating) return;
      setIsGenerating(true);
      try {
          const fullWorld = await WorldCreationService.generateFullWorld(geminiService, state.isNsfw);
          setState(fullWorld);
      } catch (e: any) {
          let errorMessage = e.message || "Lỗi không xác định";
          if (errorMessage.includes("429") && errorMessage.includes("RESOURCE_EXHAUSTED")) {
              errorMessage = "Bạn đã gửi quá nhiều yêu cầu trong một thời gian ngắn. Vui lòng chờ một lát rồi thử lại.";
          }
          alert(`Lỗi tạo thế giới tự động: ${errorMessage}`);
      } finally {
          setIsGenerating(false);
      }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        let preset = await WorldPresetService.loadPresetFromFile(file);
        
        // --- Hydrate for backward compatibility ---
        const defaultState = getInitialState();
        preset = { ...defaultState, ...preset };
        preset.character = { ...defaultState.character, ...preset.character };
        
        // Migrate old skills location
        if ((preset.character as any).skills) {
            preset.skills = (preset.character as any).skills;
            delete (preset.character as any).skills;
        }
        
        // Migrate old single goldenFinger to new goldenFingers array
        if ((preset as any).goldenFinger) {
            const oldGf = (preset as any).goldenFinger;
            preset.goldenFingers = [{
                id: `gf_${Date.now()}`,
                enabled: oldGf.enabled,
                type: oldGf.type,
                name: '', // Add missing name property
                description: oldGf.description,
            }];
            delete (preset as any).goldenFinger;
        }

        // Safely hydrate array properties to prevent crashes from null values in old presets
        if (!Array.isArray(preset.goldenFingers)) {
            preset.goldenFingers = defaultState.goldenFingers;
        } else {
            // Ensure all loaded golden fingers have a name property
            preset.goldenFingers = preset.goldenFingers.map(gf => ({
                name: '',
                ...gf
            }));
        }
        if (!Array.isArray(preset.skills)) preset.skills = defaultState.skills;
        if (!Array.isArray(preset.initialFactions)) preset.initialFactions = defaultState.initialFactions;
        if (!Array.isArray(preset.initialNpcs)) preset.initialNpcs = defaultState.initialNpcs;

        
        preset.initialFactions.forEach(f => {
            if ((f as any).description === undefined) (f as any).description = '';
        });

        preset.initialNpcs.forEach(n => {
            if (n.nhanSac === undefined) n.nhanSac = 80;
            if (n.miLuc === undefined) n.miLuc = 80;
            if (n.vanKhi === undefined) n.vanKhi = 50;
        });
        
        setState(preset);
      } catch (error: any) {
        alert(error.message || "Không thể tải file thiết lập.");
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    }
  };


  return (
    <div className="relative overflow-hidden min-h-screen bg-[#120c18] text-[#e8dff5] p-4 sm:p-6 md:p-8">
       <style>{`
        .theme-sensual-bg {
          background-image: radial-gradient(circle at top right, rgba(127, 59, 155, 0.4), transparent 40%),
                            radial-gradient(circle at bottom left, rgba(224, 37, 133, 0.3), transparent 50%);
        }
        .theme-h1 { text-shadow: 0 0 8px rgba(224, 37, 133, 0.8); }
        .animate-fade-in-fast { animation: fade-in-fast 0.3s ease-out forwards; }
        @keyframes fade-in-fast { from { opacity: 0; } to { opacity: 1; } }
       `}</style>
      <div className="absolute inset-0 theme-sensual-bg"></div>
      <div className="relative max-w-4xl mx-auto">
        <header className="text-center my-8 animate-fade-in-down">
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-wider theme-h1">Kiến Tạo Vị Diện</h1>
          <p className="text-lg text-[#a08cb6] mt-2">Nơi những thế giới táo bạo nhất được khai sinh.</p>
        </header>
        
        <div className="mb-6">
            <Button onClick={handleFullAutoGenerate} disabled={isGenerating} className="w-full inline-flex items-center justify-center gap-2">
                <SparklesIcon isLoading={isGenerating} />
                <span>{isGenerating ? 'ĐANG SÁNG TẠO...' : 'AI TỰ ĐỘNG TẠO TOÀN BỘ THẾ GIỚI'}</span>
            </Button>
        </div>
        
        <main className="space-y-8">
          <WorldInfoForm state={state} setState={setState} settingsHook={settingsHook} isGenerating={isGenerating} setIsGenerating={setIsGenerating} />
          <CharacterInfoForm state={state} setState={setState} settingsHook={settingsHook} isGenerating={isGenerating} setIsGenerating={setIsGenerating} />
          <GoldenFingerForm state={state} setState={setState} settingsHook={settingsHook} isGenerating={isGenerating} setIsGenerating={setIsGenerating} />
          <SkillsForm state={state} setState={setState} settingsHook={settingsHook} isGenerating={isGenerating} setIsGenerating={setIsGenerating} />
          <ProgressionSystemsForm state={state} setState={setState} settingsHook={settingsHook} isGenerating={isGenerating} setIsGenerating={setIsGenerating} />
          <InitialEntitiesForm state={state} setState={setState} settingsHook={settingsHook} isGenerating={isGenerating} setIsGenerating={setIsGenerating} />

          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".json" className="hidden" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
             <Button onClick={handleSavePreset} variant="secondary">Lưu Thiết Lập</Button>
             <Button onClick={triggerFileLoad} variant="secondary">Tải Thiết Lập</Button>
             <Button onClick={onBackToMenu} variant="secondary">Quay về Menu</Button>
             <Button onClick={handleCreateWorld}>Tạo Thế Giới</Button>
          </div>
        </main>
      </div>
    </div>
  );
};


export default WorldCreatorScreen;