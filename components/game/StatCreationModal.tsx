import React, { useState, useEffect } from 'react';
import { CharacterStat, StatType } from '../../types';
import Button from '../ui/Button';
import InputField from '../ui/InputField';
import TextareaField from '../ui/TextareaField';

interface StatCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newStatData: CharacterStat & { name: string }) => void;
}

const statTypeOptions: { value: StatType; label: string }[] = [
    { value: StatType.GOOD, label: 'Tốt (GOOD)' },
    { value: StatType.BAD, label: 'Xấu (BAD)' },
    { value: StatType.INJURY, label: 'Thương tích (INJURY)' },
    { value: StatType.NEUTRAL, label: 'Trung lập (NEUTRAL)' },
    { value: StatType.SPECIAL, label: 'Năng lực/Vật phẩm Đặc biệt (SPECIAL)' },
    { value: StatType.NSFW, label: 'Nhạy cảm (NSFW)' },
];


const StatCreationModal: React.FC<StatCreationModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [effect, setEffect] = useState('');
  const [source, setSource] = useState('');
  const [cure, setCure] = useState('');
  const [type, setType] = useState<StatType | ''>('');
  const [duration, setDuration] = useState('');

  useEffect(() => {
    if (!isOpen) {
      // Reset form when modal closes
      setName('');
      setDescription('');
      setEffect('');
      setSource('');
      setCure('');
      setType('');
      setDuration('');
    }
  }, [isOpen]);

  const canSubmit = name.trim() !== '' && type !== '';

  const handleSubmit = () => {
    if (!canSubmit) return;
    
    const parsedDuration = parseInt(duration, 10);
    const newStatData: CharacterStat & { name: string } = {
        name: name.trim(),
        description: description.trim(),
        effect: effect.trim(),
        source: source.trim(),
        cure: cure.trim(),
        type: type as StatType, // We know it's not empty because of canSubmit
        duration: duration.trim() === '' || isNaN(parsedDuration) ? undefined : parsedDuration,
    };

    onSubmit(newStatData);
  };

  if (!isOpen) return null;

  return (
     <div 
      className="fixed inset-0 bg-black bg-opacity-80 z-50 flex justify-center items-center p-4"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-md mx-auto rounded-2xl p-1 bg-gradient-to-br from-yellow-400 to-amber-600 shadow-[0_0_30px_rgba(251,191,36,0.5)] transform transition-all duration-300 ease-out scale-95 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-b from-[#1a1a1a] to-[#101010] rounded-[14px]">
            <div className="flex justify-between items-center p-6 border-b border-amber-500/30">
                <h2 className="text-2xl font-bold text-amber-300 font-rajdhani" style={{textShadow: '0 0 8px rgba(251, 191, 36, 0.6)'}}>Tạo Thuộc Tính Mới</h2>
                <button 
                    onClick={onClose}
                    className="text-amber-300/70 hover:text-white transition-colors rounded-full p-2 -mr-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    aria-label="Đóng"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <div className="p-6">
                <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
                    <p className="text-sm text-gray-400 pb-2">Tạo ra một trạng thái hoặc vật phẩm mới cho nhân vật. Thuộc tính loại "Đặc biệt" sẽ xuất hiện ở mục riêng.</p>
                    <InputField id="create-stat-name" label="Tên Trạng thái (*)" value={name} onChange={e => setName(e.target.value)} placeholder="VD: Lời nguyền Huyết Ảnh" />
                    <div>
                        <label htmlFor="create-stat-type" className="block text-sm font-medium text-[#e8dff5] mb-2">Loại Trạng thái (*)</label>
                        <select
                            id="create-stat-type"
                            value={type}
                            onChange={e => setType(e.target.value as StatType | '')}
                            className="w-full px-4 py-3 bg-[#120c18] border-2 border-[#3a2d47] rounded-lg text-white placeholder:text-[#a08cb6]/50 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all"
                        >
                            <option value="" disabled>-- Chọn một loại --</option>
                            {statTypeOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                    </div>
                    <TextareaField id="create-stat-desc" label="Mô tả (bỏ trống = không có)" value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="VD: Một lời nguyền cổ xưa được khắc trên da, phát ra ánh sáng mờ ảo."/>
                    <TextareaField id="create-stat-effect" label="Ảnh hưởng (bỏ trống = không có)" value={effect} onChange={e => setEffect(e.target.value)} rows={3} placeholder="VD: Giảm 20% sức mạnh phép thuật, gây đau đớn nhẹ khi sử dụng năng lượng."/>
                    <TextareaField id="create-stat-source" label="Nguồn gốc (bỏ trống = không có)" value={source} onChange={e => setSource(e.target.value)} rows={2} placeholder="VD: Bị dính phải khi mở một chiếc rương cổ trong hầm mộ."/>
                    <TextareaField id="create-stat-cure" label="Cách chữa trị (bỏ trống = không có)" value={cure} onChange={e => setCure(e.target.value)} rows={2} placeholder="VD: Cần được thanh tẩy bởi một tu sĩ cấp cao hoặc tìm thấy 'Nước Mắt Thánh Nữ'."/>
                    <InputField id="create-stat-duration" label="Thời gian (phút, trống = vĩnh viễn)" type="number" value={duration} onChange={e => setDuration(e.target.value)} placeholder="VD: 60" />
                </div>
                <div className="flex flex-col sm:flex-row-reverse gap-4 pt-6">
                    <Button onClick={handleSubmit} disabled={!canSubmit}>Tạo Thuộc Tính</Button>
                    <Button onClick={onClose} variant="secondary">Hủy</Button>
                </div>
            </div>
        </div>
      </div>
      <style>{`
        @keyframes scale-in {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-scale-in {
          animation: scale-in 0.2s ease-out forwards;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #f59e0b; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #fcd34d; }
      `}</style>
    </div>
  );
};

export default StatCreationModal;
