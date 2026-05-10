# AGENTS.md - Orchestration Guide

## Project Context
Dự án tập trung vào việc phát triển các trò chơi nền web phong cách cổ điển và hiện đại (Minesweeper, Tetris, Snake, Fishing, WW2 Simulation...) sử dụng công nghệ Web tiêu chuẩn (HTML, CSS, JavaScript). Mục tiêu là tối ưu hóa UI/UX, tạo trải nghiệm mượt mà và viết mã nguồn dễ bảo trì.

## Active Agents/Skills
Danh sách các Kỹ năng (Skills) đã được cài đặt và kích hoạt cho dự án này:

### Các System-level Sub-agents (Thực thể độc lập)
- **@A-Manager**: Người điều phối tổng quyền (Orchestrator). Nhận yêu cầu lớn và tự động phân rã, uỷ quyền cho các Sub-agents.
- **@A-Core**: Đảm nhiệm vai trò Core Developer, tập trung vào logic, hiệu suất và kiến trúc nền tảng.
- **@A-UX**: Đảm nhiệm vai trò UX/UI Designer, chuyên biệt hóa về thẩm mỹ giao diện và trải nghiệm người dùng.
- **@A-Test**: Đảm nhiệm vai trò QA/QC Tester, chịu trách nhiệm tìm bug, phân tích rủi ro và kiểm định giao diện bằng hình ảnh thực tế.

### Các Kỹ năng cơ bản

1. **clean-code**: Đảm bảo toàn bộ mã nguồn tuân thủ các nguyên tắc thiết kế phần mềm sạch, dễ đọc và dễ bảo trì.
2. **systematic-debugging**: Cung cấp phương pháp tiếp cận có hệ thống, từng bước để xác định nguyên nhân gốc rễ và sửa lỗi logic hiệu quả.
3. **concise-planning**: Định hướng quá trình lập kế hoạch triển khai ngắn gọn, có cấu trúc trước khi viết mã.
4. **git-pushing**: Quản lý quy trình làm việc với Git, tự động hóa việc viết commit message và đồng bộ mã nguồn chuẩn xác.
5. **lint-and-validate**: Kiểm tra, định dạng mã nguồn và xác nhận độ an toàn, nhất quán của mã trước khi chạy thực tế.
6. **javascript-mastery**: Áp dụng các mẫu thiết kế (design patterns), tính năng hiện đại và tối ưu hóa hiệu năng chuyên sâu cho JavaScript.
7. **antigravity-design-expert**: Tạo ra các giao diện UI/UX thẩm mỹ cao, từ phong cách cổ điển đến hiện đại.
8. **Nhóm GitNexus (`gitnexus`, `gitnexus-claude-plugin`, `gitnexus-cursor-integration`, `gitnexus-shared`, `gitnexus-test-setup`, `gitnexus-web`)**: Hỗ trợ mạnh mẽ trong việc phân tích repository, tương tác đa môi trường và đồng bộ dữ liệu dự án nâng cao.

## Coordination Guide
- **Uỷ quyền qua Tổng Giám Đốc (Đề xuất)**: Người dùng có thể đi thẳng qua `@A-Manager` bằng 1 câu lệnh duy nhất (ví dụ: "@A-Manager hãy xây dựng tính năng X") thay vì phải gọi từng người. Manager sẽ tự động lên kế hoạch và phân việc.
- **Lên ý tưởng và Thiết kế**: Bắt đầu mọi thay đổi lớn bằng `concise-planning`. Nếu thay đổi liên quan đến giao diện, kết hợp ngay với `antigravity-design-expert`.
- **Viết Code**: Tuân thủ `clean-code` và áp dụng `javascript-mastery` trong quá trình lập trình.
- **Xử lý Lỗi**: Luôn kích hoạt `systematic-debugging` kết hợp `lint-and-validate` để bắt và sửa lỗi triệt để.
- **Quản lý Phiên bản**: Kết thúc mỗi chặng công việc bằng `git-pushing` và điều phối qua hệ sinh thái `GitNexus`.

## MCP Tools Menu

1. **Tên MCP/Tool**: dev-tools (Puppeteer)
   - **Có gì trong tay**: Hệ thống duyệt web ảo có khả năng mở URL, chụp ảnh màn hình, lấy code từ DOM và tương tác cơ bản (click, gõ phím).
   - **Khi nào cần dùng**: Bắt buộc dùng để mở đường dẫn (ví dụ file HTML, localhost), chụp ảnh màn hình và tự kiểm định/review lỗi sau mỗi lần tạo hoặc sửa giao diện UI.

2. **Tên MCP/Tool**: leankg (LeanKG)
   - **Có gì trong tay**: Khả năng phân tích mã nguồn diện rộng (Knowledge Graph) và cảnh báo tác động chéo.
   - **Khi nào cần dùng**: Bắt buộc dùng để quét "Blast Radius" (tầm ảnh hưởng của thay đổi) trước khi chạm vào hoặc thay đổi logic cốt lõi của dự án.

## Session Protocol
**Mandatory First Step — Không thể bỏ qua:**
Khi bắt đầu bất kỳ phiên làm việc mới nào, AI PHẢI:
1. Đọc `.claude/knowledge/knowledge-index.md` để lấy danh sách KI.
2. Nếu task hiện tại liên quan đến bất kỳ tag nào trong index (vd: "gsap", "storage", "api"), đọc nội dung KI đó TRƯỚC khi viết code.
3. Nêu rõ trong câu trả lời đầu tiên: "Đã kiểm tra KI — [tên KI liên quan hoặc 'Không có KI liên quan']".
