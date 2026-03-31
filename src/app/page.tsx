import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-gray-100">
        <span className="text-xl font-bold text-blue-600">Volingi</span>
        <div className="flex items-center gap-4">
          <Link href="/auth/login" className="text-sm text-gray-600 hover:text-gray-900">
            Sign in
          </Link>
          <Link
            href="/auth/register"
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-md transition-colors"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-8 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
          🇫🇷 French immersion through real volunteering
        </div>
        <h1 className="text-5xl font-bold text-gray-900 leading-tight">
          Learn French by doing
          <br />
          <span className="text-blue-600">what matters</span>
        </h1>
        <p className="mt-6 text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
          Volingi matches volunteers learning French with nonprofits that need skilled help.
          Stop drilling flashcards. Start real conversations that make a difference.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4 flex-wrap">
          <Link
            href="/auth/register"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-md text-base transition-colors"
          >
            Start volunteering →
          </Link>
          <Link
            href="/auth/register"
            className="border border-gray-300 hover:border-gray-400 text-gray-700 font-medium px-6 py-3 rounded-md text-base transition-colors"
          >
            Post a project
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-4xl mx-auto px-8 pb-24">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            {
              icon: "🎯",
              title: "Smart matching",
              desc: "We match you to projects based on your French level, skills, and location.",
            },
            {
              icon: "📈",
              title: "Track your CEFR progress",
              desc: "See your language journey from A1 to C2 with each session you complete.",
            },
            {
              icon: "🌍",
              title: "Real-world immersion",
              desc: "Translate phrases on the fly and log vocabulary from actual conversations.",
            },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="bg-gray-50 rounded-xl p-6">
              <div className="text-3xl mb-3">{icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
