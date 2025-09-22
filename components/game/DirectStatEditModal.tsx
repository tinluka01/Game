import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import InputField from '../ui/InputField';
import TextareaField from '../ui/TextareaField';

type DirectEditData = {
    label: string;
    value: string | number;
    inputType: 'text' | 'number' | 'textarea';
} | null;

interface DirectStatEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newValue: string | number) => void;
  initialData: DirectEditData;
}

const DirectStatEditModal: React.FC<DirectStatEditModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [value, setValue] = useState<string | number>('');

  useEffect(() => {
    if (isOpen && initialData) {
      setValue(initialData.value);
    }
  }, [isOpen, initialData]);

  const handleSave = () => {
    onSave(value);
  };

  if (!isOpen || !initialData) {
    return null;
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Chỉnh sửa: ${initialData.label}`}>
      <div className="space-y-6">
        {initialData.inputType === 'textarea' ? (
          <TextareaField
            id="direct-edit-value"
            label="Giá trị mới"
            value={String(value)}
            onChange={(e) => setValue(e.target.value)}
            rows={5}
          />
        ) : (
          <InputField
            id="direct-edit-value"
            label="Giá trị mới"
            type={initialData.inputType}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoFocus
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); }}
          />
        )}
        <div className="flex flex-col sm:flex-row-reverse gap-4 pt-2">
           <Button onClick={handleSave}>Lưu Thay Đổi</Button>
           <Button onClick={onClose} variant="secondary">Hủy</Button>
        </div>
      </div>
    </Modal>
  );
};

export default DirectStatEditModal;