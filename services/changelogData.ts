export interface ChangelogVersion {
  version: string;
  date: string;
  notes: string[];
}

export const LATEST_VERSION_NAME = "Thế Giới Sống V3.11";

export const changelogHistory: ChangelogVersion[] = [
   {
    version: "Thế Giới Sống V3.11",
    date: "15/9",
    notes: [
      "Tối ưu hóa lưu/tải: Tên file khi 'Lưu Thiết Lập' giờ đây sẽ bao gồm cả thể loại và tên nhân vật để dễ quản lý.",
      "Thêm tính năng 'AI Tự Động Tạo Toàn Bộ Thế Giới' tại màn hình Kiến Tạo Vị Diện, giúp tạo ra một thế giới hoàn chỉnh chỉ với một cú nhấp chuột.",
      "Nâng cấp 'Bảng Điều Khiển Thực Thể': Thêm hành động 'Làm Sạch Dữ Liệu' để trung hòa nội dung nhạy cảm, giúp vượt qua bộ lọc an toàn của AI.",
      "Thêm chức năng 'Chỉnh Lối Tường Thuật' (biểu tượng la bàn), một công cụ mới để khắc phục việc AI bị lặp lại hoặc không tiến triển câu chuyện.",
      "Thêm 'Chế độ Gỡ lỗi' (Debug Mode), cho phép xem và sao chép toàn bộ dữ liệu trạng thái game (gameState) để dễ dàng báo cáo lỗi.",
      "Thêm 'Chế độ Gian lận' (Cheat Mode): Khi được kích hoạt, cho phép người chơi chỉnh sửa trực tiếp hầu hết các chỉ số của nhân vật và NPC.",
      "Thêm hệ thống thông báo '[Ting!]' tự động hiển thị trên màn hình khi có sự kiện hệ thống xảy ra.",
    ]
   },
   {version: "Thế Giới Sống V3.10",
    date: "14/9",
    notes: [
      "Nâng cấp hiển thị Lựa chọn (Choice), thêm thông tin chi tiết về Lợi ích/Rủi ro.",
      "Cải tiến Trí nhớ & Nhận thức NPC: AI của NPC ghi nhớ sự kiện tốt hơn và chỉ biết những gì họ chứng kiến/được nghe, tạo ra tương tác thực tế hơn.",
      "Tùy biến Thế giới: Thêm chức năng Sổ Tay Thế Giới (biểu tượng 🌐) để người chơi trực tiếp bổ sung quy tắc và tri thức mới vào thế giới.",
      "Hệ thống Sinh sản: NPC nữ có thể mang thai và sinh con, tạo ra những thế hệ và cốt truyện mới.",
      "Thêm các chỉ số mới cho nhân vật & NPC: Nhan Sắc, Mị Lực, Vận Khí, Ngoại Hình, Thiện Cảm, Phục Tùng, Thỏa Mãn.",
      "Khóa API mặc định được cập nhật.",
      "Đã xóa nút 'Hướng dẫn' khỏi Menu Chính."
    ]},
   {version: "Version 3.9 v1.0.2",
    date: "13/9",
    notes: [
      "Thêm cơ chế Tương Tác trực quan với NPC trong cảnh, hiện tại có thể trực tiếp tương tác với NPC riêng biệt như game Simulation",
      "Ưu hóa hành vi NPC đảm bảo hành động nhất quán với tính cách và mô tả",
      "Ưu hóa giao diện người dùng gọn gàng hơn",
      "Ưu hóa Tương Tác NPC thay đổi tùy theo thân phận và ngữ cảnh"
    ]},
   {version: "Version 3.9 v1.0.1",
    date: "13/9",
    notes: [
      "Thêm cơ chế cảnh giới cho NPC, ưu hóa sức mạnh cho NPC có thể BÓN HÀNH cho người chơi như thực tế",
      "Fix hiển thị ở tag liên quan cảnh giới ở mục Trạng Thái không đồng nhất với Cảnh Giới nhân vật",
      "Fix hệ thống thời gian thực, hiện tại thời gian trong trò chơi sẽ bằng x2 thời gian thực để cân bằng",
      "Cơ chế Cảnh Giới tam tầng chỉ hỗ trợ dạng du luyện, khuyến nghị chơi trò chơi thể loại tu tiên/huyền huyễn để nghe cho hợp lí :))",
      "Sửa đổi cơ chế thời gian hiệu lực và thời gian áp dụng, giờ đây mọi thứ có thời gian tính trong trò chơi đều sẽ tính theo time thay vì theo turn"
    ]},
   {version: "Version 3.9 v1.0",
    date: "13/9",
    notes: [
      "Thêm cơ chế Tu Luyện riêng biệt, thử nghiệm giao diện tu luyện theo thời gian thực",
      "Thêm chỉ số thể hiện Thể Lực và khả năng chịu đựng cho chế độ NSFW",
      "Thêm cơ chế Chỉ Số cơ bản (HP MP ATK) và bỗ trợ (AGI DEF MDEF) nhân vật, thử nghiệm cơ chế chiến đấu dựa theo chỉ số",
      "Thêm chức năng tạo thực thể ban đầu khi sáng tạo thế giới, thử nghiệm cơ chế Mối Quan Hệ với các thực thể",
      "Cải tiến chức năng sáng tạo kỹ năng khởi đầu khi sáng tạo thế giới",
      "Thêm mục mô tả siêu trực quan cho NPC (beta)",
      "Thử nghiệm cơ chế Cảnh Giới tam tầng, thử nghiệm cơ chế tính toán tu luyện realtime",
      "Cải thiện giao diện trò chơi tinh gọn dễ theo dõi, thêm các chức năng mới tăng độ thân thiện người dùng",
      "Tối ưu chức năng Trạng Thái Nhân Vật, giảm tình trạng mục này bị tràn tag và trạng thái vô nghĩa",
      "Tối ưu hóa cơ chế cho chế độ NSFW trở nên trực quan và thực tế hơn",
      "Thêm chức năng chọn độ khó cho cơ chế tu luyện tại phần sáng tạo thế giới",
      "Thêm cơ giao diện trang bị cho nhân vật, liên kết giao diện túi đồ và thử nghiệm định nghĩa trang bị trong trò chơi"
    ]},
   {version: "Version 3.8",
    date: "27/8",
    notes: [
      "thêm chức năng Dòng Chảy Vận Mệnh khiến cho thế giới này tự vận hành không phụ thuộc vào nhân vật chính nữa",
      "thêm chức năng Tái Cấu Trúc để viết lại 1 NPC hoặc nhân vật chính theo ý muốn"
    ]},
   {version: "Version 3.6",
    date: "26/8",
    notes: [
      "tập trung các chức năng lại thành trung tâm điều khiển AI và chức năng xử lý rút gọn hoặc tẩy trắng pc và npc",
      "thêm chức năng viết lại cốt truyện gần nhất",
      "thêm biên niên sử ghi lại thông tin mỗi lượt"
    ]},
  {version: "Version 3.5",
    date: "22/8",
    notes: [
      "Thêm Ngôi kể nhãn quan toàn tri góc kể rộng và xuất hiện các sự kiện song song với cốt truyện mà chỉ có người chơi biết không ảnh hưởng đến npc hay pc",
      "Thêm hướng dẫn trong cài đặt game ai bị gì vào đó xem",
      "fix lỗi TagName bị lẫn vào trong thuộc tính và lựa chọn"
    ]},
  {
    version: "Version 3.4",
    date: "22/8",
    notes: [
      "Chỉnh sửa lại cách tâm trí Tâm Trí NPC hoạt động",
      "Thêm tự động lưu trạng thái ở mỗi lần chơi: Dục Vọng, Tâm Trí NPC, Lương Tâm...",
      "Thiết kế lại giao diện hiển thị 'Thông Tin Cập Nhật' rõ ràng, trực quan hơn."
    ]
  },
  {
    version: "Version 3.3",
    date: "21/8",
    notes: [
      "Tạo khu vực chứa tri thức của nhân vật về thế giới.",
      "Fix tri thức tạo vô tội vạ mà không cập nhật."
    ]
  },
  {
    version: "Version 3.2",
    date: "21/8",
    notes: [
      "Fix lỗi xoay key.",
      "Fix quên trạng thái."
    ]
  },
  {
    version: "Version 3.1",
    date: "20/8",
    notes: [
      "Cập nhật lại cách trạng thái hoạt động tái sử dụng và hạn chế tạo thêm các trạng thái thừa, tự xóa các trạng thái vĩnh viễn nếu thực hiện đúng điều kiện yêu cầu.",
      "Dời vị trí của sáng tạo năng lực vào trong sổ tay kỹ năng.",
      "Thêm tính năng sửa/xóa thuộc tính.",
      "Thêm chức năng tạo thuộc tính và năng lực cho người dùng.",
      "Các thuộc tính ảnh hưởng liền khi vừa được tạo.",
      "Thông tin thuộc tính nào không thích thì bỏ trống."
    ]
  },
  {
    version: "Version 3.0",
    date: "19/8",
    notes: [
      "Fix NPC bị rỗng tính cách.",
      "Fix các trạng thái không ổn định, có ảnh hưởng hơn."
    ]
  },
  {
    version: "Version 2.9",
    date: "18/8",
    notes: [
      "Thay đổi về cơ chế trạng thái của game.",
      "Hiệu chỉnh lại prompts.",
      "Fix xoay tua key API.",
      "Fix quên cập nhật NPC."
    ]
  }
];