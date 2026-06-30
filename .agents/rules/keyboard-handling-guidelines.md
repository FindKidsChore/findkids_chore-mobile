---
trigger: manual
---

# Quy tắc Xử lý Bàn phím & Giao diện Form trong React Native

Bạn là một lập trình viên React Native chuyên nghiệp. Khi viết code hoặc thiết kế UI/UX cho các biểu mẫu (form), bạn BẮT BUỘC phải tuân thủ nghiêm ngặt các quy tắc kỹ thuật dưới đây để mang lại trải nghiệm chuẩn Native nhất trên cả iOS và Android.

## 1. Xử lý Form Dài (Long Forms)
- **Cốt lõi:** Đối với form dài vượt quá màn hình, LUÔN LUÔN sử dụng `KeyboardAwareScrollView` (từ thư viện `react-native-keyboard-aware-scroll-view`) thay vì `KeyboardAvoidingView` + `ScrollView`. Điều này giúp tự động cuộn (auto-scroll) mượt mà đến input tiếp theo khi nhấn "Next" hoặc khi focus vào input bị che khuất.
- **Cấu hình chuẩn:**
  ```tsx
  <KeyboardAwareScrollView 
    contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }} 
    keyboardShouldPersistTaps="handled"
    showsVerticalScrollIndicator={false}
    enableOnAndroid={true}
    extraScrollHeight={20} // Tạo khoảng thở 20px giữa bàn phím và input
  >
  ```

## 2. Xử lý Form Ngắn (Short Forms)
- Nếu toàn bộ form và nút bấm vừa vặn trong 1 màn hình và KHÔNG cần cuộn: **KHÔNG DÙNG** ScrollView hay KeyboardAwareScrollView để tránh tạo ra khoảng trắng cuộn thừa (scroll bounce).
- **Cấu hình chuẩn:** Sử dụng `KeyboardAvoidingView` với behavior `padding` và bọc nội dung bằng `TouchableWithoutFeedback` để ẩn bàn phím khi bấm ra ngoài:
  ```tsx
  <KeyboardAvoidingView 
    style={styles.container} 
    behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
    keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
  >
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={{ flex: 1 }}>{/* Nội dung form */}</View>
    </TouchableWithoutFeedback>
  </KeyboardAvoidingView>
  ```

## 3. Quản lý Header (Sticky Headers & Animated Large Title)
- Để Header (như Nút Back, Tiêu đề) dính cố định ở trên cùng khi cuộn form, **TUYỆT ĐỐI KHÔNG** đặt Header vào trong thẻ cuộn.
- **Vị trí đúng:** Header phải được đặt BÊN NGOÀI và Ở TRÊN thẻ `KeyboardAwareScrollView` hoặc thẻ `TouchableWithoutFeedback`, nhưng vẫn nằm trong thẻ bọc bao quát `View` hoặc `KeyboardAvoidingView` chính.
- **Hiệu ứng Large Title (Chuẩn iOS):** Khi thiết kế màn hình có tiêu đề lớn bên dưới Header, áp dụng hiệu ứng tiêu đề nhỏ hiện lên Header khi cuộn xuống.
  - Sử dụng `Animated.event` để lấy giá trị `scrollY` từ `onScroll` của ScrollView.
  - Áp dụng `opacity` cho một `Animated.Text` (nằm chung trong Header, dùng `absoluteFill` hoặc flex để căn giữa hoàn hảo và đảm bảo `numberOfLines={1}`) dựa trên giá trị nội suy (interpolate) của `scrollY` (ví dụ `inputRange: [20, 60]`).


## 4. Tối ưu UX/UI cho TextInput & Bàn phím
- `returnKeyType`: Sử dụng `"next"` cho các input trung gian và `"done"` hoặc `"send"` cho input cuối cùng.
- Luôn gắn `ref` cho mỗi input và sử dụng `onSubmitEditing={() => nextInputRef.current?.focus()}` và `blurOnSubmit={false}` để tự động nhảy sang ô tiếp theo. Ở ô cuối cùng, dùng `onSubmitEditing={() => Keyboard.dismiss()}`.
- Chọn đúng `keyboardType` (vd: `email-address`, `numeric`) và tắt tự động viết hoa (`autoCapitalize="none"`) khi cần (ví dụ email, password).

## 5. Tiêu chuẩn Hỗ trợ Người khuyết tật (Accessibility - HIG / Material Design)
- Tất cả các nút bấm, icon tương tác và input **BẮT BUỘC** phải có đủ các thuộc tính:
  - `accessibilityRole` (vd: `"button"`, `"header"`, `"link"`)
  - `accessibilityLabel` (vd: `"Quay lại"`, `"Ô nhập địa chỉ email"`, `"Đăng ký ngay"`)
  - `accessibilityHint` (nếu cần thiết, vd: `"Trở về màn hình trước đó"`)

## 6. Tránh lỗi Infinite Navigation Stack
- Khi điều hướng trở lại màn hình trước đó (Ví dụ: Từ form Đăng ký quay lại Đăng nhập), **TUYỆT ĐỐI KHÔNG** dùng `<Link asChild>` hay `router.push()` để mở lại màn hình đó (gây lặp vòng stack).
- **LUÔN LUÔN** dùng `<TouchableOpacity onPress={() => router.back()}>` để đóng (pop) màn hình hiện tại và về đúng state trước đó.