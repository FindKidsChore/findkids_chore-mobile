export const isRewardLimitReached = (item: any, inventory: any[]): boolean => {
  if (!item || !inventory || !Array.isArray(inventory)) return false;

  const boughtItems = inventory.filter((inv: any) => inv.item?.id === item.id);
  if (boughtItems.length === 0) return false;

  if (item.renewalType === "NONE") {
    return true; // Already bought at least once
  }

  // Get the latest purchase date
  const latestPurchase = boughtItems.reduce((latest, current) => {
    return new Date(latest.createdAt) > new Date(current.createdAt)
      ? latest
      : current;
  });

  const latestDate = new Date(latestPurchase.createdAt);
  const now = new Date();

  if (item.renewalType === "DAILY") {
    // Check if bought today
    return latestDate.toDateString() === now.toDateString();
  }

  if (item.renewalType === "WEEKLY") {
    // Check if bought this week (Monday to Sunday)
    const currentDay = now.getDay();
    const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() + diffToMonday);
    startOfWeek.setHours(0, 0, 0, 0);

    return latestDate >= startOfWeek;
  }

  if (item.renewalType === "CUSTOM") {
    const daysLimit = item.customRenewalDays || 1;
    const msLimit = daysLimit * 24 * 60 * 60 * 1000;
    return now.getTime() - latestDate.getTime() < msLimit;
  }

  return false;
};
