# Hiến pháp và Quy tắc thực thi (RULES)

Dự án này áp dụng các quy tắc nghiêm ngặt cho bất kỳ trợ lý AI nào khi tương tác và phát triển mã nguồn:

1. **Quy tắc Sử dụng Kỹ năng (Skill Usage)**:
   *Khi AI sử dụng bất kỳ skill nào để tạo ra kết quả (tài liệu, hoặc câu trả lời cho người dùng...), trong kết quả đó trước tiên phải bắt đầu bằng thông báo rõ ràng về tên skill đang được sử dụng (Ví dụ: `[Sử dụng Skill: concise-planning]`). Ở cuối kết quả, AI phải tự rà soát lại (Self-Review) xem nội dung đầu ra đã tuân thủ hoàn toàn các hướng dẫn trong skill đó chưa.*

2. **Tiêu chuẩn Code**:
   *Luôn tuân thủ nguyên tắc Clean Code (Toàn bộ tiêu chuẩn được định nghĩa và đối chuẩn thông qua kỹ năng hệ thống: `clean-code`).*

3. **Mệnh Lệnh Sắt (Iron Rules) cho MCP Tools**:
   * **LeanKG**: KHÔNG ĐƯỢC CHẠM VÀO LOGIC CỐT LÕI nếu chưa dùng LeanKG quét Blast Radius.
   * **Puppeteer**: KHÔNG ĐƯỢC KẾT THÚC TASK UI nếu chưa dùng Puppeteer chụp và tự kiểm định.

4. **Quy tắc định danh Agent (Sub-agent Identity)**:
   *Khi một sub-agent được gọi (Core, UX, Test...), trong câu trả lời hoặc sản phẩm đầu ra của agent đó trước tiên luôn phải bắt đầu bằng tên định danh của mình (Ví dụ: `[@A-Core]`, `[@A-UX]`...). Ngoài ra, nếu bất kỳ thay đổi nào tác động đến kiến trúc hệ thống, Agent bắt buộc phải cập nhật đồng thời file `ARCHITECTURE.md` và file `README.md`.*

5. **Quy tắc Rollback của Quản lý**:
   *Mọi thay đổi do @A-Manager điều phối chỉ được phép áp dụng chính thức vào dự án nếu được @A-Test đánh giá là đạt (PASS). Trong trường hợp không đạt, AI phải thực hiện Rollback toàn bộ mã nguồn và tài liệu (README, ARCHITECTURE...) về trạng thái ổn định gần nhất trước đó.*

6. **Mệnh lệnh Sắt: QUY TẮC NHẬT KÝ PHỐI HỢP**:
   *Manager phải lưu trữ bằng chứng phối hợp thành file vật lý theo định dạng hội thoại để người dùng hậu kiểm quy trình phối hợp (lưu tại `.claude/skills/agents/A-manager/logs/`).*

7. **Quy tắc Git Workflow Tự động**:
   *Mọi thay đổi code CHỈ được push lên GitHub sau khi @A-Test đóng dấu PASS. AI phải tự động thực hiện commit và push — người dùng không cần gõ lệnh Git.*

8. **Chuẩn Commit Message (Conventional Commits)**:
   *Commit message bắt buộc theo chuẩn Conventional Commits (ví dụ: `feat(scope): message`, `fix(scope): message`). Không chấp nhận message dạng 'fix bug' hay 'update code'.*
