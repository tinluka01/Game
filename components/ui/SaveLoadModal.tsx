import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import Button from './Button';
import { SaveSlotInfo, GameState } from '../../types';
import * as GameSaveService from '../../services/GameSaveService';

interface SaveLoadModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'save' | 'load';
  onSlotClick: (slot: number) => void;
  gameStateForSave?: GameState; // Only needed for save mode
}

const SaveLoadModal: React.FC<SaveLoadModalProps> = ({ isOpen, onClose, mode, onSlotClick, gameStateForSave }) => {
  const [slots, setSlots] = useState<SaveSlotInfo[]>([]);
  
  useEffect(() => {
    if (isOpen) {
      setSlots(GameSaveService.getManualSaveSlotsInfo());
    }
  }, [isOpen]);

  const handleAction = (slot: number) => {
    if (mode === 'save' && gameStateForSave) {
        GameSaveService.saveManualSave(slot, gameStateForSave);
        setSlots(GameSaveService.getManualSaveSlotsInfo()); // Refresh UI
        onSlotClick(slot); // Propagate click to let parent know save is done
    } else if (mode === 'load') {
        onSlotClick(slot);
    }
  };

  const title = mode === 'save' ? 'Lưu Game Thủ Công' : 'Tải Game Thủ Công';
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
            {slots.map(slot => (
                <div key={slot.slotNumber} className="group flex items-center gap-2">
                    <button 
                        onClick={() => handleAction(slot.slotNumber)}
                        disabled={mode === 'load' && slot.isEmpty}
                        className="flex-grow text-left p-4 bg-[#120c18] rounded-lg border-2 border-[#3a2d47] hover:border-[#e02585] transition-all disabled:opacity-50 disabled:hover:border-[#3a2d47] disabled:cursor-not-allowed w-full"
                    >
                        <div className="flex justify-between items-center">
                            <span className="font-bold text-lg text-white">Ô {slot.slotNumber}</span>
                            {!slot.isEmpty && <span className="text-xs text-gray-400 font-mono">{slot.saveDate}</span>}
                        </div>
                        {slot.isEmpty ? (
                            <p className="text-gray-500 italic">Trống</p>
                        ) : (
                            <div>
                                <p className="text-base text-gray-300 truncate">{slot.characterName}</p>
                                <p className="text-sm text-gray-400">Lượt {slot.turnCount}</p>
                            </div>
                        )}
                    </button>
                </div>
            ))}
        </div>
         <div className="mt-6">
            <Button onClick={onClose} variant="secondary" className="w-full">Hủy</Button>
        </div>
         <style>{`
            .custom-scrollbar::-webkit-scrollbar { width: 6px; }
            .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
            .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #633aab; border-radius: 10px; }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #e02585; }
        `}</style>
    </Modal>
  );
};

export default SaveLoadModal;