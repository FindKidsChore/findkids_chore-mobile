# Forms, Keyboard and Accessibility

- Dùng pattern của màn hình tương tự. Repo hiện không phụ thuộc React Hook Form/Zod nên không bắt buộc thêm cho một form đơn lẻ.
- Form dài có thể dùng `KeyboardAwareScrollView`; form/modal ngắn có thể dùng `KeyboardAvoidingView`. Chọn theo layout và kiểm thử Android/iOS.
- Cấu hình `keyboardShouldPersistTaps`, `returnKeyType`, `keyboardType`, `autoCapitalize` và luồng focus phù hợp. CTA quan trọng không được bị che.
- `router.back()` để đóng route có history; dùng `replace`/điều hướng đích khi route có thể vào từ deep link.
- Dùng `react-native-safe-area-context`, không dùng `SafeAreaView` deprecated từ core React Native.
- Touch target khoảng 44pt iOS/48dp Android; icon-only button có `accessibilityRole` và `accessibilityLabel`.
- Không truyền trạng thái chỉ bằng màu. Hỗ trợ text scaling, contrast, focus order, disabled/loading và thông báo lỗi dễ hiểu.
