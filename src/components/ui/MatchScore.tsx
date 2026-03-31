export function MatchScore({ score }: { score: number }) {
  const color =
    score >= 80 ? "text-green-600" : score >= 60 ? "text-yellow-600" : "text-red-500";
  const ring =
    score >= 80 ? "ring-green-500" : score >= 60 ? "ring-yellow-500" : "ring-red-400";

  return (
    <div
      className={`flex flex-col items-center justify-center w-14 h-14 rounded-full ring-2 ${ring} bg-white`}
    >
      <span className={`text-lg font-bold leading-none ${color}`}>{score}</span>
      <span className="text-[10px] text-gray-400 leading-none mt-0.5">match</span>
    </div>
  );
}
