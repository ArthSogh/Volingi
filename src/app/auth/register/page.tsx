"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authService } from "@/services/auth.service";
import type { UserType } from "@/types";

type Step = "type" | "credentials";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("type");
  const [userType, setUserType] = useState<UserType>("volunteer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    const result = await authService.register({ email, password, userType });
    setLoading(false);

    if (!result.success) {
      setError(result.error ?? "Registration failed");
    } else {
      router.push("/onboarding");
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Volingi</h1>
          <p className="mt-2 text-gray-600">Create your account</p>
        </div>

        <div className="bg-white shadow rounded-lg p-8">
          {step === "type" && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">I am a…</h2>
              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={() => { setUserType("volunteer"); setStep("credentials"); }}
                  className="flex items-start gap-4 p-4 border-2 border-gray-200 hover:border-blue-500 rounded-lg text-left transition-colors group"
                >
                  <div className="text-3xl">🙋</div>
                  <div>
                    <div className="font-medium text-gray-900 group-hover:text-blue-700">Volunteer</div>
                    <div className="text-sm text-gray-500 mt-1">
                      I want to improve my French while contributing to meaningful projects.
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => { setUserType("nonprofit"); setStep("credentials"); }}
                  className="flex items-start gap-4 p-4 border-2 border-gray-200 hover:border-blue-500 rounded-lg text-left transition-colors group"
                >
                  <div className="text-3xl">🏢</div>
                  <div>
                    <div className="font-medium text-gray-900 group-hover:text-blue-700">Nonprofit / Organization</div>
                    <div className="text-sm text-gray-500 mt-1">
                      We need skilled volunteers and want to welcome French learners.
                    </div>
                  </div>
                </button>
              </div>

              <p className="text-center text-sm text-gray-600 pt-2">
                Already have an account?{" "}
                <Link href="/auth/login" className="text-blue-600 hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          )}

          {step === "credentials" && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex items-center gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => { setStep("type"); setError(""); }}
                  className="text-sm text-blue-600 hover:underline"
                >
                  ← Back
                </button>
                <span className="text-sm text-gray-500">
                  Registering as{" "}
                  <span className="font-medium capitalize">{userType}</span>
                </span>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Min 8 characters"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2 px-4 rounded-md text-sm transition-colors"
              >
                {loading ? "Creating account…" : "Create account"}
              </button>

              <p className="text-center text-sm text-gray-600">
                Already have an account?{" "}
                <Link href="/auth/login" className="text-blue-600 hover:underline">
                  Sign in
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
