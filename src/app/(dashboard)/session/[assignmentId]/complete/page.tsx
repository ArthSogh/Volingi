import Link from "next/link";

export default async function SessionCompletePage({
  params,
  searchParams,
}: {
  params: Promise<{ assignmentId: string }>;
  searchParams: Promise<{ words?: string; minutes?: string }>;
}) {
  const [{ assignmentId }, sp] = await Promise.all([params, searchParams]);
  const words = sp.words ?? "0";
  const minutes = sp.minutes ?? "0";

  return (
    <div className="max-w-md mx-auto text-center py-20 space-y-6">
      <div className="text-5xl">🎉</div>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Session complete!</h1>
        <p className="text-gray-500 mt-1">Great work today.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-2xl font-bold text-gray-900">{minutes}</div>
          <div className="text-sm text-gray-500 mt-1">Minutes volunteered</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-2xl font-bold text-gray-900">{words}</div>
          <div className="text-sm text-gray-500 mt-1">French words learned</div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Link
          href="/progress"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-md text-sm transition-colors"
        >
          View my progress
        </Link>
        <Link
          href={`/assignments`}
          className="border border-gray-300 hover:border-gray-400 text-gray-700 font-medium py-2.5 px-6 rounded-md text-sm transition-colors"
        >
          Back to assignments
        </Link>
      </div>
    </div>
  );
}
