import type { ImageSourcePropType } from "react-native";

export interface AchievementArtwork {
  id: string;
  image: ImageSourcePropType;
  name: { vi: string; en: string };
  shortName?: { vi: string; en: string };
  description: { vi: string; en: string };
}

// Artwork catalog only. Earned state must come from the achievement API.
const ALL_ARTWORK: AchievementArtwork[] = [
  {
    id: "FIRST_STEP",
    image: require("../../assets/achievements/01-first-step-achievement.png"),
    name: { vi: "Bước chân đầu tiên", en: "First step" },
    shortName: { vi: "Bước đầu", en: "First step" },
    description: {
      vi: "Mỗi hành trình giỏi giang bắt đầu từ một nhiệm vụ nhỏ.",
      en: "Every great journey starts with one little task.",
    },
  },
  {
    id: "ON_STREAK",
    image: require("../../assets/achievements/02-on-streak-achievement.png"),
    name: { vi: "Ngọn lửa nhỏ", en: "Streak starter" },
    description: {
      vi: "Mỗi ngày một chút, con xây dựng thói quen tốt.",
      en: "A little effort every day builds a good habit.",
    },
  },
  {
    id: "HARD_WORKER",
    image: require("../../assets/achievements/03-hard-worker-achievement.png"),
    name: { vi: "Ngôi sao chăm chỉ", en: "Hard worker" },
    shortName: { vi: "Chăm chỉ", en: "Hard worker" },
    description: {
      vi: "Những việc con làm giúp ngôi nhà thêm ấm áp.",
      en: "Your hard work makes home a happier place.",
    },
  },
  {
    id: "MORNING_HERO",
    image: require("../../assets/achievements/04-morning-hero-achievement.png"),
    name: { vi: "Anh hùng buổi sáng", en: "Morning hero" },
    shortName: { vi: "Buổi sáng", en: "Morning hero" },
    description: {
      vi: "Bắt đầu buổi sáng bằng một việc tốt nhé!",
      en: "Start your morning with a good deed!",
    },
  },
  {
    id: "NIGHT_KNIGHT",
    image: require("../../assets/achievements/05-night-knight-achievement.png"),
    name: { vi: "Hiệp sĩ bóng đêm", en: "Night knight" },
    shortName: { vi: "Buổi tối", en: "Night knight" },
    description: {
      vi: "Hoàn thành việc nhỏ để sẵn sàng cho một giấc ngủ ngon.",
      en: "Finish your little tasks and get ready for a good night's sleep.",
    },
  },
  {
    id: "SELF_STARTER",
    image: require("../../assets/achievements/06-self-starter-achievement.png"),
    name: { vi: "Chuyên gia tự giác", en: "Self starter" },
    shortName: { vi: "Tự giác", en: "Self starter" },
    description: {
      vi: "Con chủ động làm việc tốt, bố mẹ vui biết bao!",
      en: "Taking the initiative makes your parents proud!",
    },
  },
  {
    id: "MIDAS_TOUCH",
    image: require("../../assets/achievements/07-midas-touch-achievement.png"),
    name: { vi: "Bàn tay vàng", en: "Midas touch" },
    description: {
      vi: "Mỗi nỗ lực nhỏ đều đáng được ghi nhận.",
      en: "Every little effort deserves recognition.",
    },
  },
  {
    id: "SAVER",
    image: require("../../assets/achievements/08-saver-achievement.png"),
    name: { vi: "Người tiết kiệm", en: "Saver" },
    shortName: { vi: "Tiết kiệm", en: "Saver" },
    description: {
      vi: "Góp từng ngôi sao để đến gần điều con mong muốn.",
      en: "Save your stars and get closer to something you wish for.",
    },
  },
  {
    id: "COLLECTOR",
    image: require("../../assets/achievements/09-collector-achievement.png"),
    name: { vi: "Nhà sưu tầm", en: "Collector" },
    shortName: { vi: "Sưu tập", en: "Collector" },
    description: {
      vi: "Một bộ sưu tập nhỏ kể câu chuyện cố gắng của con.",
      en: "Your collection tells the story of your efforts.",
    },
  },
  {
    id: "CHORE_LEGEND",
    image: require("../../assets/achievements/10-chore-legend-achievement.png"),
    name: { vi: "Siêu nhân việc nhà", en: "Chore legend" },
    description: {
      vi: "Mỗi việc tốt hôm nay giúp con trở thành phiên bản giỏi giang hơn.",
      en: "Every good deed helps you grow a little more.",
    },
  },
];

const rules: Record<string, { vi: string; en: string }> = {
  FIRST_STEP: {
    vi: "Hoàn thành 1 nhiệm vụ được duyệt.",
    en: "Complete your first approved task.",
  },
  HARD_WORKER: {
    vi: "Hoàn thành 50 nhiệm vụ được duyệt.",
    en: "Complete 50 approved tasks.",
  },
  MORNING_HERO: {
    vi: "Nộp đúng hạn 10 nhiệm vụ buổi sáng và được duyệt.",
    en: "Submit 10 morning tasks on time and have them approved.",
  },
  NIGHT_KNIGHT: {
    vi: "Nộp đúng hạn 10 nhiệm vụ buổi tối và được duyệt.",
    en: "Submit 10 evening tasks on time and have them approved.",
  },
  MIDAS_TOUCH: {
    vi: "Kiếm được tổng cộng 1.000 sao, kể cả sao đã tiêu.",
    en: "Earn 1,000 stars in total, including stars already spent.",
  },
  SAVER: {
    vi: "Có ít nhất 500 sao trong ví cùng lúc.",
    en: "Have at least 500 stars in your wallet at once.",
  },
  COLLECTOR: {
    vi: "Đổi quà thành công 5 lần.",
    en: "Redeem rewards successfully 5 times.",
  },
};
export const ACHIEVEMENT_ARTWORK = ALL_ARTWORK.filter((b) => b.id in rules).map(
  (b) => ({ ...b, description: rules[b.id] }),
);

export const ACHIEVEMENT_GROUPS = [
  {
    id: "effort",
    name: { vi: "Bắt đầu và chăm chỉ", en: "Little steps, big efforts" },
    icon: "leaf-outline" as const,
    color: "#65A30D",
    ids: ["FIRST_STEP", "HARD_WORKER"],
  },
  {
    id: "habits",
    name: { vi: "Thói quen tốt", en: "Good habits" },
    icon: "sunny-outline" as const,
    color: "#D97706",
    ids: ["MORNING_HERO", "NIGHT_KNIGHT"],
  },
  {
    id: "stars",
    name: { vi: "Sao và bộ sưu tập", en: "Stars and collections" },
    icon: "star-outline" as const,
    color: "#CA8A04",
    ids: ["MIDAS_TOUCH", "SAVER", "COLLECTOR"],
  },
];
