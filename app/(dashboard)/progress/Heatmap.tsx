"use client";

interface Props {
  data: Record<string, number>;
}

export default function Heatmap({ data }: Props) {
  const weeks: Date[][] = [];
  const now = new Date();

  // Build 52 weeks of dates going back from today
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - 52 * 7 + 1);
  // Start from Sunday
  startDate.setDate(startDate.getDate() - startDate.getDay());

  for (let w = 0; w < 53; w++) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + w * 7 + d);
      if (date <= now) week.push(date);
    }
    if (week.length > 0) weeks.push(week);
  }

  function intensity(count: number) {
    if (count === 0) return "bg-slate-100 dark:bg-slate-700";
    if (count < 5) return "bg-green-200 dark:bg-green-900";
    if (count < 10) return "bg-green-400 dark:bg-green-700";
    if (count < 20) return "bg-green-600 dark:bg-green-500";
    return "bg-green-800 dark:bg-green-400";
  }

  const months = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  const days = ["日", "一", "三", "五"];

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1 min-w-max">
        {/* Day labels */}
        <div className="flex flex-col gap-1 mr-1">
          <div className="h-4" />
          {[0, 1, 2, 3, 4, 5, 6].map((d) => (
            <div key={d} className="h-3 text-xs text-slate-400 dark:text-slate-500 flex items-center">
              {d % 2 === 0 ? days[d / 2] : ""}
            </div>
          ))}
        </div>

        {/* Weeks */}
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {/* Month label */}
            <div className="h-4 text-xs text-slate-400 dark:text-slate-500">
              {week[0] && week[0].getDate() <= 7
                ? months[week[0].getMonth()]
                : ""}
            </div>
            {week.map((date, di) => {
              const key = date.toISOString().slice(0, 10);
              const count = data[key] ?? 0;
              return (
                <div
                  key={di}
                  className={`w-3 h-3 rounded-sm ${intensity(count)} cursor-default`}
                  title={`${key}: ${count} 次複習`}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 mt-3 text-xs text-slate-400 dark:text-slate-500">
        <span>少</span>
        {["bg-slate-100 dark:bg-slate-700", "bg-green-200 dark:bg-green-900", "bg-green-400 dark:bg-green-700", "bg-green-600 dark:bg-green-500", "bg-green-800 dark:bg-green-400"].map((c, i) => (
          <div key={i} className={`w-3 h-3 rounded-sm ${c}`} />
        ))}
        <span>多</span>
      </div>
    </div>
  );
}
