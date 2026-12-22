import type { ChildStatisticsDtoStarsRewardsItem } from "../../api/child-statistics/schemas";

export type StatisticsRewardGroup = {
  key: string;
  name: string | null;
  sourceIds: (string | null)[];
  amount: number;
};

/** Sum historical spending, not current reward prices or redemption counts. */
export function groupStatisticsRewards(
  rewards: readonly ChildStatisticsDtoStarsRewardsItem[],
  language: string,
): StatisticsRewardGroup[] {
  const groups = new Map<string, StatisticsRewardGroup>();
  for (const reward of rewards) {
    const name =
      reward.name?.normalize("NFC").trim().replace(/\s+/gu, " ") || null;
    // Unnamed rewards form an explicitly unknown spending bucket.
    const key = name ? `name:${name.toLocaleLowerCase("vi")}` : "unknown";
    const group = groups.get(key);
    if (group) {
      group.amount += reward.amount;
      group.sourceIds.push(reward.id);
    } else {
      groups.set(key, {
        key,
        name,
        sourceIds: [reward.id],
        amount: reward.amount,
      });
    }
  }

  const collator = new Intl.Collator(language);
  return [...groups.values()].sort(
    (a, b) =>
      b.amount - a.amount || collator.compare(a.name ?? "", b.name ?? ""),
  );
}
