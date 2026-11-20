// Người gọi chủ động hủy sau 60 giây. Máy nhận có thêm ít thời gian để nhận
// tín hiệu hủy, tránh tự báo "từ chối" ngay trước khi cuộc gọi được ghi MISSED.
export const OUTGOING_RING_TIMEOUT_MS = 60_000;
export const INCOMING_RING_TIMEOUT_MS = OUTGOING_RING_TIMEOUT_MS + 5_000;
