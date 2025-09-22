import React, { useMemo, useState } from 'react';
import { GameState, NPC } from '../../types';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import ToggleSwitch from '../ui/ToggleSwitch';

interface NpcInteractionModalProps {
  isOpen: boolean;
  onClose: () => void;
  npc: NPC | null;
  gameState: GameState | null;
  onInteract: (actionString: string) => void;
}

const DetailItem: React.FC<{ label: string; value: string | number | undefined | null }> = ({ label, value }) => (
    value || value === 0 ? (
        <div>
            <span className="font-semibold text-gray-400">{label}: </span>
            <span className="text-white">{String(value)}</span>
        </div>
    ) : null
);

const NpcInteractionModal: React.FC<NpcInteractionModalProps> = ({ isOpen, onClose, npc, gameState, onInteract }) => {
    const [isForced, setIsForced] = useState(false);
    const [customAction, setCustomAction] = useState('');

    const faction = useMemo(() => {
        if (!npc?.factionId || !gameState) return null;
        if (npc.factionId === 'independent') return { name: 'Không' };
        return gameState.worldContext.initialFactions.find(f => f.id === npc.factionId) || null;
    }, [npc, gameState]);

    if (!isOpen || !npc) return null;

    const handleInteract = (actionString: string) => {
        const prefix = isForced ? '(Ép buộc) ' : '';
        onInteract(`${prefix}${actionString}`);
    };

    const handleCustomInteract = () => {
        if (customAction.trim()) {
            handleInteract(customAction.trim());
        }
    };
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Tương tác với ${npc.name}`}>
            <div className="space-y-4">
                <div className="p-3 bg-black/20 rounded-lg space-y-1.5 text-sm">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                        <DetailItem label="Thiện Cảm" value={npc.thienCam} />
                        <DetailItem label="Phục Tùng" value={npc.phucTung} />
                        <DetailItem label="Thỏa Mãn" value={npc.thoaMan} />
                        <DetailItem label="Tâm trạng" value={npc.mood} />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <Button variant="choice" onClick={() => handleInteract(`Nói chuyện với ${npc.name}.`)}>Nói chuyện</Button>
                    <Button variant="choice" onClick={() => handleInteract(`Giao dịch với ${npc.name}.`)}>Giao dịch</Button>
                    <Button variant="choice" onClick={() => handleInteract(`Tấn công ${npc.name}.`)}>Tấn công</Button>
                    <Button variant="choice" onClick={() => handleInteract(`Quan sát ${npc.name}.`)}>Quan sát</Button>
                </div>

                <div className="pt-3 border-t border-white/10">
                    <div className="p-3 bg-red-900/20 rounded-lg space-y-3">
                        <ToggleSwitch
                            id="force-toggle"
                            label="Hành động Ép buộc"
                            description="Bỏ qua thiện cảm, có thể gây ra hậu quả nghiêm trọng."
                            enabled={isForced}
                            setEnabled={setIsForced}
                        />
                         <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            <Button variant="choice" onClick={() => handleInteract(`Hôn ${npc.name}.`)}>Hôn</Button>
                            <Button variant="choice" onClick={() => handleInteract(`Sờ ngực ${npc.name}.`)}>Sờ ngực</Button>
                            <Button variant="choice" onClick={() => handleInteract(`Sờ mông ${npc.name}.`)}>Sờ mông</Button>
                            <Button variant="choice" onClick={() => handleInteract(`Cởi áo ${npc.name}.`)}>Cởi áo</Button>
                            <Button variant="choice" onClick={() => handleInteract(`Cởi quần ${npc.name}.`)}>Cởi quần</Button>
                            <Button variant="choice" onClick={() => handleInteract(`Yêu cầu quan hệ với ${npc.name}.`)}>Yêu cầu Quan hệ</Button>
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Hành động 18+ khác..."
                                value={customAction}
                                onChange={(e) => setCustomAction(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleCustomInteract()}
                                className="flex-grow px-3 py-2 bg-[#120c18] border-2 border-[#3a2d47] rounded-lg text-white placeholder:text-sm"
                            />
                            <Button variant="primary" onClick={handleCustomInteract} className="!w-auto !py-1 !px-3" disabled={!customAction.trim()}>Gửi</Button>
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default NpcInteractionModal;