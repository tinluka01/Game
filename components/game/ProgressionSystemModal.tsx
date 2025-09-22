import React from 'react';
import Modal from '../ui/Modal';
import { WorldCreationState } from '../../types';

interface ProgressionSystemModalProps {
  isOpen: boolean;
  onClose: () => void;
  worldContext: WorldCreationState | null;
}

const ProgressionSystemModal: React.FC<ProgressionSystemModalProps> = ({ isOpen, onClose, worldContext }) => {
  if (!isOpen || !worldContext) return null;

  const { cultivationSystem, rankSystem } = worldContext;
  const hasCultivation = cultivationSystem && cultivationSystem.length > 0;
  const hasRank = rankSystem && rankSystem.length > 0;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Hệ Thống Thế Giới">
      <div className="max-h-[70vh] overflow-y-auto custom-scrollbar pr-3">
        {hasCultivation && (
          <section className="mb-6">
            <h3 className="text-xl font-bold text-[#e02585] mb-3 font-rajdhani tracking-wider">Hệ Thống Tu Luyện / Cấp Độ</h3>
            <div className="space-y-3">
              {cultivationSystem.map((level, index) => (
                <div key={index} className="p-3 bg-black/20 rounded-lg">
                  <p className="font-semibold text-white">{level.name}</p>
                  <p className="text-sm text-gray-400">{level.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}
        
        {hasRank && (
          <section>
            <h3 className="text-xl font-bold text-[#e02585] mb-3 font-rajdhani tracking-wider">Hệ Thống Phẩm Cấp</h3>
            <div className="space-y-3">
              {rankSystem.map((level, index) => (
                <div key={index} className="p-3 bg-black/20 rounded-lg">
                  <p className="font-semibold text-white">{level.name}</p>
                  <p className="text-sm text-gray-400">{level.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {!hasCultivation && !hasRank && (
            <p className="text-center text-gray-500 italic py-8">Thế giới này không có hệ thống tiến trình đặc biệt.</p>
        )}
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

export default ProgressionSystemModal;
