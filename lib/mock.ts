export type Exercise = {
  id: number;
  name: string;
  sets: number;
  reps: number;
  weight: number;
  done?: boolean;
};

export const todayPlan = {
  name: "推拉分化·胸背日",
  minutes: 52,
  exercises: 6,
  lastCompleted: "2026.06.09",
};

export const exercises: Exercise[] = [
  { id: 1, name: "杠铃卧推", sets: 4, reps: 8, weight: 70 },
  { id: 2, name: "上斜哑铃卧推", sets: 3, reps: 10, weight: 28 },
  { id: 3, name: "坐姿划船", sets: 4, reps: 10, weight: 55 },
  { id: 4, name: "哑铃飞鸟", sets: 3, reps: 12, weight: 14 },
  { id: 5, name: "绳索下拉", sets: 3, reps: 12, weight: 42 },
  { id: 6, name: "面拉", sets: 3, reps: 15, weight: 25 },
];

export const weekPlans = [
  { day: "周一", name: "胸背日", exercises: 6, minutes: 52, status: "已完成" },
  { day: "周二", name: "腿部日", exercises: 5, minutes: 48, status: "未开始" },
  { day: "周三", name: "休息日", exercises: 0, minutes: 0, status: "恢复" },
  { day: "周四", name: "肩臂日", exercises: 6, minutes: 45, status: "未开始" },
  { day: "周五", name: "胸背日", exercises: 6, minutes: 52, status: "今日" },
  { day: "周六", name: "腿部日", exercises: 5, minutes: 50, status: "未开始" },
  { day: "周日", name: "休息日", exercises: 0, minutes: 0, status: "恢复" },
];

export const progressDays = Array.from({ length: 30 }, (_, index) => {
  const day = index + 1;
  return {
    day,
    state: [2, 4, 6, 9, 11, 13, 16, 18, 20, 23, 25, 27].includes(day)
      ? "trained"
      : day === 12
        ? "today"
        : "rest",
  };
});

export const dailyMinutes = [42, 0, 54, 32, 28, 0, 48];
export const sixWeekCounts = [3, 4, 3, 5, 4, 5];

export const planOptions = ["推拉分化·胸背日", "腿部力量强化", "肩臂泵感训练", "全身燃脂循环"];
