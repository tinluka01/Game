import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { WorldCreationState } from '../../types';
import TextareaField from '../ui/TextareaField';

interface WorldCodexModalProps {
  isOpen: boolean;
  onClose: () => void;
  worldContext: WorldCreationState | null;
  onSave: (updates: Partial<Pick<WorldCreationState, 'worldRules' | 'worldKnowledge'>>) => void;
}

const WorldCodexModal: React.FC<WorldCodexModalProps> = ({ isOpen, onClose, worldContext, onSave }) => {
  const [rules, setRules] = useState('');
  const [knowledge, setKnowledge] = useState('');

  useEffect(() => {
    if (isOpen && worldContext) {
      setRules((worldContext.worldRules || []).join('\n'));
      setKnowledge((worldContext.worldKnowledge || []).join('\n'));
    }
  }, [isOpen, worldContext]);

  const handleSave = () => {
    const updatedRules = rules.split('\n').filter(r => r.trim() !== '');
    const updatedKnowledge = knowledge.split('\n').filter(k => k.trim() !== '');
    onSave({ worldRules: updatedRules, worldKnowledge: updatedKnowledge });
    onClose();
  };
  
  if (!worldContext) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Sổ Tay Thế Giới">
      <div className="space-y-6">
        <div>
          <TextareaField
            id="world-rules"
            label="Luật Lệ Thế Giới"
            placeholder="Mỗi quy tắc trên một dòng. AI sẽ tuân thủ nghiêm ngặt các luật lệ này. VD: 'Tất cả rồng đều có khả năng nói.'"
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            rows={5}
          />
          <p className="text-xs text-gray-400 mt-1">Các quy tắc cốt lõi mà AI phải tuân theo khi tạo ra câu chuyện.</p>
        </div>
        <div>
          <TextareaField
            id="world-knowledge"
            label="Tri Thức Thế Giới"
            placeholder="Mỗi mảnh tri thức trên một dòng. AI sẽ sử dụng thông tin này làm bối cảnh. VD: 'Vương quốc Eldoria đã sụp đổ 100 năm trước.'"
            value={knowledge}
            onChange={(e) => setKnowledge(e.target.value)}
            rows={5}
          />
           <p className="text-xs text-gray-400 mt-1">Các sự kiện, lịch sử, hoặc lore mà AI nên biết.</p>
        </div>
        <div className="flex flex-col sm:flex-row-reverse gap-4 pt-2">
          <Button onClick={handleSave}>Lưu và Đóng</Button>
          <Button onClick={onClose} variant="secondary">Hủy</Button>
        </div>
      </div>
    </Modal>
  );
};

export default WorldCodexModal;