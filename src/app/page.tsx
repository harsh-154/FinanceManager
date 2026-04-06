import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const session = await auth();
  if (session) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 flex flex-col">
      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-3xl text-center animate-fade-in">
          <div className="inline-flex items-center gap-2 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 px-4 py-2 rounded-full text-sm font-medium mb-8">
            <span className="material-icons text-lg">auto_awesome</span>
            AI-Powered Finance Management
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight text-gray-900 dark:text-white mb-6">
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">
              FinManager
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
            Track income & expenses, split bills with friends, and scan receipts
            with AI — all in one beautiful dashboard.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/register"
              className="group inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 transition-all duration-300 transform hover:-translate-y-0.5"
            >
              Get Started Free
              <span className="material-icons text-lg group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-semibold py-3 px-8 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all duration-300"
            >
              <span className="material-icons text-lg">login</span>
              Sign In
            </Link>
          </div>

          {/* Feature cards */}
          <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                icon: "account_balance_wallet",
                title: "Track Finances",
                desc: "Monitor income, expenses, and bills in real-time",
                color: "from-green-500 to-emerald-600",
              },
              {
                icon: "group",
                title: "Split Bills",
                desc: "Share expenses and settle debts with friends",
                color: "from-blue-500 to-indigo-600",
              },
              {
                icon: "document_scanner",
                title: "Scan Receipts",
                desc: "AI extracts items & totals from bill photos",
                color: "from-purple-500 to-pink-600",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group bg-white dark:bg-gray-800/50 rounded-2xl p-6 shadow-md border border-gray-100 dark:border-gray-700/50 hover:shadow-xl hover:border-indigo-200 dark:hover:border-indigo-700 transition-all duration-300 transform hover:-translate-y-1"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg`}
                >
                  <span className="material-icons text-white text-xl">
                    {feature.icon}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-gray-400 dark:text-gray-500">
        © {new Date().getFullYear()} FinManager. Built with Next.js, Prisma & PostgreSQL.
      </footer>
    </div>
  );
}
