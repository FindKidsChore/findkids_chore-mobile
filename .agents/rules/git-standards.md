# Git Standards

- Kiểm tra `git status` và diff; bảo toàn thay đổi chưa commit của người dùng.
- Không tự tạo branch, commit, push, merge, rebase hay reset nếu người dùng chưa yêu cầu trong tác vụ hiện tại.
- Không commit trực tiếp lên `main`/`master`; theo nhánh và quy trình repository thực tế.
- Commit dùng Conventional Commits bằng tiếng Anh: `type(scope): subject`.
- Một commit đại diện cho một thay đổi logic có thể review/build; không trộn thay đổi không liên quan nếu có thể tách an toàn.
- Không dùng scope của tính năng đã loại như Locket hoặc level.
- Trước khi push, kiểm tra history, upstream, trạng thái sạch và lint/test phù hợp.
