import React from 'react';
import Button from '../ui/Button';
import { AiSettings, Choice } from '../../types';
import { BrainIcon } from '../icons/BrainIcon';
import { RewriteIcon } from '../icons/RewriteIcon';
import { CompassIcon } from '../icons/CompassIcon';

interface ChoiceBoxProps {
    choices: Choice[];
    onChoice: (choice: string) => void;
    isLoading: boolean;
    aiSettings: AiSettings;
    customAction: string;
    onCustomActionChange: (action: string) => void;
    onOpenAiControlModal: () => void;
    canRewrite: boolean;
    onRequestRewrite: () => void;
    canCorrect: boolean;
    onRequestCorrection: () => void;
}

const LUST_FLAVOR_TEXT = {
    DOMINATION: 'Thống Trị',
    HARMONY: 'Đồng Điệu',
    SUBMISSION: 'Phục Tùng',
    TEASING: 'Trêu Ghẹo',
    AI_FREESTYLE: 'AI Tự Do',
    SEDUCTION: 'Quyến Rũ',
};

const AIStateAnnunciator: React.FC<{
    aiSettings: AiSettings;
}> = ({ aiSettings }) => {
    const { isLogicModeOn, lustModeFlavor, isConscienceModeOn, isStrictInterpretationOn, destinyCompassMode } = aiSettings;
    const getMessage = (): { text: string; className: string } => {
        if (!isLogicModeOn) {
            return {
                text: `<strong>CẢNH BÁO:</strong> Logic TẮT. Bạn có toàn quyền của Tác Giả, AI sẽ tuân theo mọi mệnh lệnh bất kể logic.`,
                className: 'text-yellow-300'
            };
        }

        let compassMessage = '';
        switch(destinyCompassMode) {
            case 'HARSH': compassMessage = 'trong bối cảnh <strong class="text-yellow-400">Khắc Nghiệt</strong>'; break;
            case 'HELLISH': compassMessage = 'trong bối cảnh <strong class="text-red-500">Nghịch Thiên</strong>'; break;
        }

        if (lustModeFlavor) {
            const flavorText = LUST_FLAVOR_TEXT[lustModeFlavor];
            let mainMessage = `Trạng thái AI: Chế độ <strong class="text-red-400">Dục Vọng (${flavorText})</strong> được kích hoạt`;
            if (isConscienceModeOn) {
                mainMessage += ` kết hợp <strong class="text-cyan-400">Lương Tâm</strong>. Hành động sẽ táo bạo nhưng có chừng mực, tránh tổn thương vĩnh viễn`;
            }
            return {
                text: `${mainMessage} ${compassMessage}.`,
                className: 'text-purple-300'
            };
        }
        
        if (isConscienceModeOn) {
            return {
               text: `Trạng thái AI: Chế độ <strong class="text-cyan-400">Lương Tâm</strong> được kích hoạt. AI sẽ ưu tiên các hành động cứu vãn ${compassMessage}.`,
               className: 'text-cyan-300'
           };
        }

        switch(destinyCompassMode) {
            case 'HARSH': return { text: `Trạng thái AI: Thế giới đang ở mức <strong class="text-yellow-400">Khắc Nghiệt</strong>. AI sẽ tạo ra thử thách cao và sự kiện bất lợi.`, className: 'text-yellow-300' };
            case 'HELLISH': return { text: `Trạng thái AI: Thế giới đang ở mức <strong class="text-red-500">Nghịch Thiên</strong>. AI sẽ chủ động tạo ra thảm họa.`, className: 'text-red-400' };
            default:
                if (isStrictInterpretationOn) {
                     return {
                        text: `Trạng thái AI: Chế độ Diễn Giải Nghiêm Túc. AI sẽ diễn giải hành động theo hướng trong sáng.`,
                        className: 'text-green-300'
                    };
                }
                return {
                    text: `Trạng thái AI: Bình thường. AI sẽ tuân thủ logic và tạo ra thử thách cân bằng.`,
                    className: 'text-gray-400'
                };
        }
    };

    const { text, className } = getMessage();

    return (
        <div className="mb-3 p-3 bg-black/25 rounded-lg text-center text-xs transition-all duration-300">
             <p className={`italic ${className}`} dangerouslySetInnerHTML={{ __html: text }} />
        </div>
    );
};

const stripHighlightTags = (text: string): string => {
    if (!text) return '';
    return text.replace(/\[\s*[\\/]?\s*(?:HN|DT)\s*\]/gi, '');
};

const ChoiceBox: React.FC<ChoiceBoxProps> = ({
    choices,
    onChoice,
    isLoading,
    aiSettings,
    customAction,
    onCustomActionChange,
    onOpenAiControlModal,
    canRewrite,
    onRequestRewrite,
    canCorrect,
    onRequestCorrection,
}) => {
    
    const handleCustomAction = () => {
        if (!isLoading && customAction.trim()) {
            onChoice(customAction.trim());
        }
    };

    return (
        <div className="bg-[#1d1526]/80 rounded-2xl p-4 border border-solid border-[#633aab]/70 shadow-[0_0_20px_rgba(99,58,171,0.4)] transition-all duration-300">
            {isLoading && choices.length === 0 ? (
                 <p className="text-center text-lg text-[#a08cb6] animate-pulse">AI đang viết...</p>
            ) : (
                <div>
                    <div className="max-h-52 overflow-y-auto pr-2 choice-scroll">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {choices.map((choice, index) => {
                                const hasDetails = choice.benefit || choice.risk;
                                return (
                                <Button
                                    key={index}
                                    onClick={() => onChoice(choice.text)}
                                    disabled={isLoading}
                                    variant="choice"
                                    className="!text-left !py-2.5 !px-4 !h-full flex flex-col justify-start"
                                >
                                    <span className="font-semibold block">{stripHighlightTags(choice.text)}</span>
                                    {hasDetails && (
                                        <div className="text-xs mt-1.5 pt-1.5 border-t border-white/10 flex flex-col items-start gap-1">
                                            {choice.benefit && <span className="text-green-300"><strong>Lợi:</strong> {stripHighlightTags(choice.benefit)}</span>}
                                            {choice.risk && <span className="text-red-300"><strong>Hại:</strong> {stripHighlightTags(choice.risk)}</span>}
                                        </div>
                                    )}
                                </Button>
                                );
                            })}
                        </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-[#3a2d47]/50">
                        <AIStateAnnunciator aiSettings={aiSettings} />

                        <p className="text-sm text-center text-[#a08cb6] mb-2">Hoặc, tự do hành động:</p>
                        <div className="flex items-center gap-2">
                           <div className="group relative flex items-center bg-[#120c18] rounded-lg border-2 border-[#3a2d47] transition-all duration-300 focus-within:border-[#e02585] focus-within:shadow-[0_0_12px_rgba(224,37,133,0.5)] flex-grow">
                                <input
                                    id="custom-action"
                                    placeholder="Nhập hành động... (hoặc *dùng lệnh meta ở đây*)"
                                    value={customAction}
                                    onChange={(e) => onCustomActionChange(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === 'Enter') handleCustomAction(); }}
                                    disabled={isLoading}
                                    className="flex-grow bg-transparent border-0 focus:ring-0 py-2.5 px-4 text-base w-full text-white placeholder:text-[#a08cb6]/50"
                                />
                                <Button
                                    onClick={handleCustomAction}
                                    disabled={isLoading || !customAction.trim()}
                                    className="!w-auto flex-shrink-0 !py-1.5 !px-4 !text-sm !rounded-md mr-2"
                                >
                                    Gửi
                                </Button>
                            </div>
                            <button 
                               onClick={onRequestCorrection}
                               disabled={isLoading || !canCorrect}
                               className="p-2.5 rounded-lg border border-solid border-[#3a2d47]/50 bg-[#1d1526] text-[#a08cb6] hover:bg-[#3a2d47] hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0" 
                               title="Chỉnh Lối Tường Thuật (Nhắc nhở AI viết tiếp)">
                               <CompassIcon />
                           </button>
                           <button 
                               onClick={onRequestRewrite}
                               disabled={isLoading || !canRewrite}
                               className="p-2.5 rounded-lg border border-solid border-[#3a2d47]/50 bg-[#1d1526] text-[#a08cb6] hover:bg-[#3a2d47] hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0" 
                               title="Viết Lại Lượt Này">
                               <RewriteIcon />
                           </button>
                           <button 
                               onClick={onOpenAiControlModal}
                               disabled={isLoading}
                               className="p-2.5 rounded-lg border border-solid border-[#3a2d47]/50 bg-[#1d1526] text-[#a08cb6] hover:bg-[#3a2d47] hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0" 
                               title="Bảng điều khiển AI">
                               <BrainIcon />
                           </button>
                       </div>
                    </div>
                </div>
            )}
            <style>{`
                .choice-scroll::-webkit-scrollbar {
                    width: 6px;
                }
                .choice-scroll::-webkit-scrollbar-track {
                    background: rgba(0,0,0,0.1);
                    border-radius: 10px;
                }
                .choice-scroll::-webkit-scrollbar-thumb {
                    background-color: #633aab;
                    border-radius: 10px;
                }
                .choice-scroll::-webkit-scrollbar-thumb:hover {
                    background-color: #e02585;
                }
            `}</style>
        </div>
    );
};

export default ChoiceBox;