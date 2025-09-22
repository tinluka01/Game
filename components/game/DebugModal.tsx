import React, { useState } from 'react';
import Modal from '../ui/Modal';
import { GameState } from '../../types';
import Button from '../ui/Button';

interface DebugModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameState: GameState | null;
}

const DebugModal: React.FC<DebugModalProps> = ({ isOpen, onClose, gameState }) => {
  const [copyStatus, setCopyStatus] = useState('Sao chép');

  const handleCopy = () => {
    if (gameState) {
      navigator.clipboard.writeText(JSON.stringify(gameState, null, 2))
        .then(() => {
          setCopyStatus('Đã sao chép!');
          setTimeout(() => setCopyStatus('Sao chép'), 2000);
        })
        .catch(err => {
          setCopyStatus('Lỗi sao chép');
          console.error('Could not copy text: ', err);
        });
    }
  };

  const gameStateString = gameState ? JSON.stringify(gameState, null, 2) : 'Chưa có dữ liệu trạng thái.';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Thông Tin Gỡ Lỗi (Debug)">
      <div className="space-y-4">
        <div className="max-h-[60vh] overflow-y-auto bg-[#120c18] p-3 rounded-lg border border-[#3a2d47] custom-scrollbar">
          <pre className="text-xs text-white whitespace-pre-wrap break-all">
            {gameStateString}
          </pre>
        </div>
        <div className="flex gap-4">
          <Button onClick={handleCopy} variant="primary" className="flex-1">{copyStatus}</Button>
          <Button onClick={onClose} variant="secondary" className="flex-1">Đóng</Button>
        </div>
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

export default DebugModal;
