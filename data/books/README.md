# Hướng Dẫn Thêm Sách Mới Lên Kệ 3D (Chỉ 3 Bước)

Thư mục `data/books/` lưu mỗi quyển sách thành **1 file `.md` (Markdown) riêng biệt**, chuẩn cấu trúc để sau này có thể kết nối trực tiếp với **Pages CMS** (`pagescms.org`) mà không cần sửa lại dữ liệu.

## Cách thêm 1 quyển sách mới:

1. **Nhạc nền (nếu có):** Chép file `.mp3` vào thư mục `audio/` (ví dụ `audio/bai-nhac-moi.mp3`).
2. **Tạo file sách mới:** Copy file `_template.md` thành tên mới không dấu (ví dụ `mua-he-nam-ay.md`), điền thông tin đầu file (Tên sách, Tác giả, Nhạc, Màu bìa) và dán nội dung câu chuyện vào bên dưới.
3. **Đăng ký lên kệ:** Mở `data/books/index.json` và thêm tên file vừa tạo vào danh sách:
   ```json
   [
     "thuong-minh-truoc-da.md",
     "mua-he-nam-ay.md"
   ]
   ```
4. **Push lên Git** ➔ Cloudflare Pages sẽ tự động cập nhật quyển sách mới lên kệ 3D của `https://tiemnhosuytu.com/album-nhac-ky-uc.html`.

## Quy ước viết nhanh trong file `.md`:
- `## TÊN CHƯƠNG` ➔ Dòng nhỏ phía trên tiêu đề trang.
- `### Tiêu Đề` ➔ Tiêu đề chính của chương/trang.
- `> Câu trích dẫn` ➔ Khung trích dẫn viền kẻ trái.
- `>> Câu điểm nhấn` ➔ Khung trích dẫn viền nét đứt.
- `![chú thích](đường-dẫn-ảnh)` ➔ Ảnh minh họa đóng khung trắng trong trang sách.
- `— Tên Tác Giả —` ➔ Chữ ký căn phải cuối sách.
