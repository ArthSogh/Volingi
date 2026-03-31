import type { CEFRLevel } from "@/types";

const LEVELS: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function CEFRProgress({ current }: { current: CEFRLevel }) {
  const currentIndex = LEVELS.indexOf(current);

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        {LEVELS.map((level, i) => {
          const isCompleted = i < currentIndex;
          const isCurrent = i === currentIndex;
          return (
            <div key={level} className="flex flex-col items-center gap-1 flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                  isCurrent
                    ? "bg-blue-600 border-blue-600 text-white scale-110"
                    : isCompleted
                    ? "bg-green-500 border-green-500 text-white"
                    : "bg-white border-gray-200 text-gray-400"
                }`}
              >
                {isCompleted ? "✓" : level}
              </div>
              {i < LEVELS.length - 1 && (
                <div className="absolute" /> // connector handled via flex gap
              )}
            </div>
          );
        })}
      </div>
      <div className="relative flex items-center h-1.5 bg-gray-200 rounded-full">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-500"
          style={{ width: `${(currentIndex / (LEVELS.length - 1)) * 100}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-400">
        {LEVELS.map((level) => (
          <span key={level} className="flex-1 text-center">
            {level}
          </span>
        ))}
      </div>
    </div>
  );
}
