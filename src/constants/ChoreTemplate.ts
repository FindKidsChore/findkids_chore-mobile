import type { AiChoreType } from "../api/chores-management/schemas";
export interface ChoreTemplate {
  id: string;
  name: string;
  points: number;
  iconUrl: string;
  aiChoreType?: AiChoreType;
}

// Chỉ gắn aiChoreType cho mẫu có nhãn ảnh tương ứng trong fastapi-ai.
// Các việc không thể xác nhận đáng tin cậy qua một ảnh vẫn để phụ huynh duyệt.
export const CHORE_TEMPLATES: ChoreTemplate[] = [
  {
    id: "1",
    name: "Đánh răng",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/toothbrush.png",
  },
  {
    id: "2",
    name: "Dọn giường",
    aiChoreType: "MAKE_BED",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/bed.png",
  },
  {
    id: "3",
    name: "Dọn dẹp phòng",
    // Tạm tắt AI, để phụ huynh duyệt: aiChoreType: "CLEAN_ROOM",
    points: 2,
    iconUrl: "https://img.icons8.com/color/96/000000/broom.png",
  },
  {
    id: "4",
    name: "Đọc một cuốn sách",
    points: 3,
    iconUrl: "https://img.icons8.com/color/96/000000/books.png",
  },
  {
    id: "5",
    name: "Rửa mặt",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/soap.png",
  },
  {
    id: "6",
    name: "Gấp quần áo",
    // Tạm tắt AI với YOLOv8n; phụ huynh duyệt: aiChoreType: "FOLD_CLOTHES",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/t-shirt.png",
  },
  {
    id: "7",
    name: "Cất giày dép đúng chỗ",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/trainers.png",
  },
  {
    id: "8",
    name: "Dọn bàn học",
    aiChoreType: "CLEAN_DESK",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/desk.png",
  },
  {
    id: "9",
    name: "Tắm",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/shower.png",
  },
  {
    id: "10",
    name: "Cho thú cưng ăn",
    // Tạm tắt AI, để phụ huynh duyệt: aiChoreType: "FEED_PET",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/dog.png",
  },
  {
    id: "11",
    name: "Làm bài tập về nhà",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/homework.png",
  },
  {
    id: "12",
    name: "Rửa chén bát",
    aiChoreType: "WASH_DISHES",
    points: 2,
    iconUrl: "https://img.icons8.com/color/96/000000/washing-dishes.png",
  },
  {
    id: "13",
    name: "Ăn sáng",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/apple.png",
  },
  // Không load ảnh
  {
    id: "14",
    name: "Rửa tay",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/washing-hands.png",
  },
  // { id: '14', name: 'Rửa tay', points: 1, iconUrl: 'https://img.icons8.com/?size=100&id=64477&format=png&color=000000' },
  {
    id: "15",
    name: "Sắp xếp đồ chơi",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/toy-car.png",
  },
  {
    id: "16",
    name: "Hút bụi sàn",
    points: 3,
    iconUrl: "https://img.icons8.com/color/96/000000/vacuum-cleaner.png",
  },
  {
    id: "17",
    name: "Dọn cơm",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/dining-room.png",
  },
  {
    id: "18",
    name: "Tập thể dục buổi sáng",
    points: 3,
    iconUrl: "https://img.icons8.com/color/96/000000/basketball.png",
  },
  {
    id: "19",
    name: "Chơi với anh/chị/em",
    points: 5,
    iconUrl: "https://img.icons8.com/color/96/000000/baby.png",
  },
  {
    id: "20",
    name: "Giữ bàn học sạch sẽ",
    aiChoreType: "CLEAN_DESK",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/desk.png",
  },
  {
    id: "21",
    name: "Mặc quần áo",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/jeans.png",
  },
  {
    id: "22",
    name: "Lau bụi",
    points: 2,
    iconUrl: "https://img.icons8.com/color/96/000000/broom.png",
  },
  {
    id: "23",
    name: "Giặt quần áo",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/washing-machine.png",
  },
  {
    id: "24",
    name: "Tưới cây",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/watering-can.png",
  },
  {
    id: "25",
    name: "Đổ rác",
    // Tạm tắt AI với YOLOv8n; phụ huynh duyệt: aiChoreType: "TAKE_OUT_TRASH",
    points: 1,
    iconUrl: "https://img.icons8.com/color/96/000000/trash.png",
  },
];
