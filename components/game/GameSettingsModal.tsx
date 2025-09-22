import React from 'react';
import Modal from '../ui/Modal';
import ToggleSwitch from '../ui/ToggleSwitch';
import Button from '../ui/Button';
import { NarrativePerspective } from '../../types';

interface GameSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  autoHideActionPanel: boolean;
  setAutoHideActionPanel: (enabled: boolean) => void;
  narrativePerspective: NarrativePerspective | undefined;
  onNarrativePerspectiveChange: (perspective: NarrativePerspective) => void;
  onOpenGuideModal: () => void;
}

const perspectiveDescriptions: Record<NarrativePerspective, { title: string; text: string; special?: string }> = {
  'Nhãn Quan Toàn Tri': {
    title: 'Nhãn Quan Toàn Tri (Khuyến khích)',
    text: 'Bạn sẽ theo chân nhân vật chính (ngôi thứ ba giới hạn), nhưng đôi khi, AI sẽ hé lộ những "cảnh cắt" đặc biệt về các sự kiện, suy nghĩ và bí mật mà nhân vật của bạn không hề hay biết, tạo ra sự kịch tính và chiều sâu cho cốt truyện.',
    special: 'Các "cảnh cắt" này sẽ được hiển thị trong một khung riêng biệt với biểu tượng con mắt (👁️) để bạn dễ dàng nhận ra.',
  },
  'Ngôi thứ ba Giới hạn': {
    title: 'Ngôi thứ ba Giới hạn',
    text: 'Câu chuyện được kể qua góc nhìn của nhân vật chính. Bạn chỉ biết những gì nhân vật của bạn biết, thấy, và cảm nhận. Một trải nghiệm nhập vai cổ điển.',
  },
  'Ngôi thứ hai': {
    title: 'Ngôi thứ hai',
    text: 'AI sẽ kể chuyện trực tiếp với bạn, sử dụng đại từ "Bạn". Đây là lối kể chuyện nhập vai sâu, khiến bạn cảm thấy mình thực sự là nhân vật chính.',
  },
  'Ngôi thứ ba Toàn tri': {
    title: 'Ngôi thứ ba Toàn tri (Cũ)',
    text: 'Người kể chuyện biết mọi thứ. AI có thể mô tả suy nghĩ và hành động của bất kỳ nhân vật nào, ở bất kỳ đâu, và lồng ghép chúng trực tiếp vào dòng tự sự chính.',
  },
};


const GameSettingsModal: React.FC<GameSettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  autoHideActionPanel, 
  setAutoHideActionPanel,
  narrativePerspective,
  onNarrativePerspectiveChange,
  onOpenGuideModal
}) => {

  const currentDescription = narrativePerspective ? perspectiveDescriptions[narrativePerspective] : null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cài Đặt Trong Game">
      <div className="space-y-8">
        
        <div>
            <h3 className="text-xl font-rajdhani uppercase tracking-wider font-bold text-white mb-4">Giao Diện</h3>
            <div className="p-4 bg-[#2a2135] rounded-lg space-y-4">
                <ToggleSwitch
                    id="auto-hide-panel-toggle"
                    label="Tự động ẩn Bảng Hành Động"
                    description="Tự động thu gọn bảng lựa chọn và hành động sau khi bạn gửi đi một lựa chọn."
                    enabled={autoHideActionPanel}
                    setEnabled={setAutoHideActionPanel}
                />
                 <div>
                    <label htmlFor="narrative-perspective-ingame" className="block text-sm font-medium text-[#e8dff5] mb-2">Ngôi kể</label>
                    <select
                        id="narrative-perspective-ingame"
                        value={narrativePerspective}
                        onChange={e => onNarrativePerspectiveChange(e.target.value as NarrativePerspective)}
                        className="w-full px-4 py-3 bg-[#120c18] border-2 border-[#3a2d47] rounded-lg text-white placeholder:text-[#a08cb6]/50 focus:outline-none focus:ring-2 focus:ring-[#e02585] focus:border-[#e02585] transition-all"
                    >
                        <option value="Nhãn Quan Toàn Tri">Nhãn Quan Toàn Tri (Khuyến khích)</option>
                        <option value="Ngôi thứ ba Giới hạn">Ngôi thứ ba Giới hạn</option>
                        <option value="Ngôi thứ hai">Ngôi thứ hai</option>
                        <option value="Ngôi thứ ba Toàn tri">Ngôi thứ ba Toàn tri (Cũ)</option>
                    </select>
                    
                    {currentDescription && (
                      <div className="mt-3 p-3 bg-black/20 rounded-lg border border-[#e02585]/30 transition-all duration-300 animate-fade-in-fast">
                          <p className="text-sm font-semibold text-[#e02585]">{currentDescription.title}</p>
                          <p className="text-xs text-gray-300 mt-1">{currentDescription.text}</p>
                          {currentDescription.special && (
                              <p className="text-xs text-amber-300 mt-2 font-bold">[ĐIỂM ĐẶC BIỆT] {currentDescription.special}</p>
                          )}
                      </div>
                    )}
                    
                    <p className="text-xs text-[#a08cb6] mt-2">Thay đổi ngôi kể sẽ có hiệu lực từ lượt tiếp theo.</p>
                </div>
            </div>
        </div>

        <div>
            <h3 className="text-xl font-rajdhani uppercase tracking-wider font-bold text-white mb-4">Trợ Giúp</h3>
            <div className="p-4 bg-[#2a2135] rounded-lg space-y-3">
                <p className="text-sm text-[#a08cb6]">Truy cập tài liệu hướng dẫn chi tiết về cơ chế trò chơi, các mẹo và thủ thuật để có trải nghiệm tốt nhất.</p>
                <Button onClick={onOpenGuideModal} variant="guide">
                    Mở Hướng dẫn
                </Button>
            </div>
        </div>
        
        <div className="pt-4">
           <Button onClick={onClose} variant="secondary" className="w-full">
             Đóng
           </Button>
        </div>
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
    </Modal>
  );
};

export default GameSettingsModal;