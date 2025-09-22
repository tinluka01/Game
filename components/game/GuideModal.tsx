import React from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { UserIcon } from '../icons/UserIcon';
import { WandIcon } from '../icons/WandIcon';
import { UsersIcon } from '../icons/UsersIcon';
import { BrainIcon } from '../icons/BrainIcon';
import { RewriteIcon } from '../icons/RewriteIcon';
import { CompassIcon } from '../icons/CompassIcon';
import { DebugIcon } from '../icons/DebugIcon';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GuideSection: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-black/20 p-4 rounded-lg border border-[#3a2d47]">
        <h3 className="flex items-center gap-3 text-xl font-bold text-[#e02585] font-rajdhani tracking-wider mb-2">
            {icon}
            <span>{title}</span>
        </h3>
        <div className="text-sm text-gray-300 space-y-2 prose">
            {children}
        </div>
        <style>{`
            .prose strong { color: #f9a8d4; }
            .prose code { 
                background-color: #120c18; 
                color: #fbcfe8; 
                padding: 0.2em 0.4em;
                margin: 0;
                font-size: 85%;
                border-radius: 6px;
                font-family: monospace;
            }
        `}</style>
    </div>
);


const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Hướng Dẫn Chơi Game">
        <div className="max-h-[70vh] overflow-y-auto custom-scrollbar pr-3">
            <div className="space-y-6">
                <GuideSection icon={<UserIcon className="h-6 w-6" />} title="Lối Chơi Cốt Lõi">
                    <p>Mục tiêu của bạn là nhập vai vào nhân vật chính và đưa ra các lựa chọn để định hình câu chuyện.</p>
                    <p>1. <strong>Đọc Cốt Truyện:</strong> AI sẽ mô tả bối cảnh và các sự kiện đang diễn ra.</p>
                    <p>2. <strong>Chọn Hành Động:</strong> Bên dưới phần cốt truyện là <strong>Bảng Hành Động</strong>. Bạn có thể chọn một trong các lựa chọn do AI đề xuất, hoặc tự nhập hành động của riêng mình vào ô văn bản.</p>
                    <p>3. <strong>Thế Giới Phản Hồi:</strong> AI sẽ viết tiếp câu chuyện dựa trên hành động của bạn.</p>
                    <p><strong>Lưu ý:</strong> Văn bản được bôi màu vàng với thẻ <code>[HN]...[/HN]</code> là tên riêng (nhân vật, địa danh...).</p>
                </GuideSection>

                <GuideSection icon={<WandIcon />} title="Lệnh Meta & Chế Độ Gian Lận">
                    <p>Bạn có quyền năng của một tác giả để thay đổi thực tại của câu chuyện.</p>
                    <p><strong>Lệnh Meta:</strong> Nhập hành động của bạn vào giữa hai dấu sao (<code>*...*</code>). Đây là một mệnh lệnh trực tiếp đến AI và sẽ được ưu tiên thực hiện.</p>
                    <p><em>Ví dụ:</em> <code>*Cho nhân vật chính 1000 linh thạch*</code> hoặc <code>*Khiến trời đổ mưa*</code>.</p>
                    <p><strong>Chế độ Gian lận (Cheat Mode):</strong> Kích hoạt trong <strong>Bảng Điều Khiển AI</strong>. Khi bật, mọi hành động của bạn đều được coi là lệnh meta, bất kể có dấu <code>*</code> hay không. Đồng thời, bạn có thể nhấn vào hầu hết các chỉ số của nhân vật và NPC để chỉnh sửa trực tiếp.</p>
                </GuideSection>
                
                 <GuideSection icon={<BrainIcon />} title="Bảng Điều Khiển AI">
                    <p>Đây là trung tâm chỉ huy của bạn, cho phép bạn điều chỉnh hành vi của AI một cách tinh vi. Bạn có thể truy cập qua biểu tượng bộ não ở Bảng Hành Động.</p>
                    <p><strong>La Bàn Định Mệnh:</strong> Điều chỉnh độ khó của thế giới, từ <strong>Bình Thường</strong> đến <strong>Nghịch Thiên</strong>.</p>
                    <p><strong>Chế độ Dục Vọng:</strong> Kích hoạt để AI mô tả các cảnh 18+ theo các phong cách khác nhau như <strong>Thống Trị</strong>, <strong>Phục Tùng</strong>, v.v.</p>
                    <p><strong>Tâm Trí NPC:</strong> Quyết định cách NPC phản ứng trong các tình huống nhạy cảm, từ <strong>Lý Trí Sắt Đá</strong> (kháng cự) đến <strong>Bản Năng Nguyên Thủy</strong> (dễ khuất phục).</p>
                    <p><strong>Logic & Diễn Giải:</strong> Bật/tắt các quy tắc logic cốt lõi của AI.</p>
                </GuideSection>

                 <GuideSection icon={<UsersIcon />} title="Bảng Điều Khiển Thực Thể">
                    <p>Đây là một tab nâng cao trong Bảng Điều Khiển AI, cho phép bạn thực hiện các hành động hàng loạt lên nhân vật hoặc NPC.</p>
                    <p><strong>Xóa:</strong> Xóa vĩnh viễn các loại trạng thái đã chọn khỏi mục tiêu.</p>
                    <p><strong>Tinh gọn (AI):</strong> Yêu cầu AI đọc, hợp nhất và tối ưu hóa các trạng thái hiện có của mục tiêu.</p>
                    <p><strong>Tái cấu trúc (AI):</strong> Yêu cầu AI thiết kế lại toàn bộ bộ trạng thái của mục tiêu dựa trên lịch sử và chỉ thị của bạn.</p>
                     <p><strong>Làm Sạch Dữ Liệu (AI):</strong> Một công cụ mạnh mẽ để yêu cầu AI viết lại toàn bộ nội dung 18+ sang ngôn ngữ trung tính, giúp "lách" các bộ lọc an toàn khi cần.</p>
                </GuideSection>

                <GuideSection icon={<RewriteIcon />} title="Viết Lại & Chỉnh Lối">
                    <p>Hai công cụ mạnh mẽ để sửa lỗi tường thuật của AI, nằm ở Bảng Hành Động.</p>
                    <p><strong>Viết Lại Lượt Này (Biểu tượng xoay tròn):</strong> Yêu cầu AI <strong>xóa bỏ hoàn toàn</strong> kết quả của lượt hiện tại và viết một kết quả mới cho hành động cuối cùng của bạn. Sử dụng khi bạn không thích kết quả hiện tại.</p>
                    <p><strong>Chỉnh Lối Tường Thuật (Biểu tượng la bàn):</strong> Yêu cầu AI <strong>viết tiếp</strong> câu chuyện, bỏ qua kết quả hiện tại. Sử dụng khi AI bị lặp lại văn bản hoặc không thúc đẩy câu chuyện tiến lên.</p>
                </GuideSection>
                 <GuideSection icon={<DebugIcon />} title="Gỡ Lỗi (Debug)">
                    <p>Nếu bạn gặp lỗi hoặc hành vi lạ, hãy mở <strong>Bảng Gỡ lỗi</strong> (biểu tượng trên thanh công cụ) và <strong>Sao chép</strong> toàn bộ nội dung. Dữ liệu này rất quan trọng để giúp nhà phát triển tìm và sửa lỗi.</p>
                </GuideSection>
            </div>
        </div>
        <div className="pt-6">
            <Button onClick={onClose} variant="secondary" className="w-full">
                Đã hiểu
            </Button>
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

export default GuideModal;
