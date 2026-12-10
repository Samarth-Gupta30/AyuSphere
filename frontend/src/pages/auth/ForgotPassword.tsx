import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mail,
  Send,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import axios from "../../api/axios";
import { isAxiosError } from "axios";

export default function ForgotPassword() {
  const [email, setEmail] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState(false);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");

    const normalizedEmail =
      email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError(
        "Please enter your email address."
      );
      return;
    }

    try {
      setLoading(true);

      await axios.post(
        "/auth/forgot-password",
        {
          email: normalizedEmail,
        }
      );

      setSuccess(true);
    } catch (error: unknown) {
      const message = isAxiosError(error)
                         ? error.response?.data?.message
                         : undefined;

      setError(
       message ||
          "Unable to process your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };


  
  if (success) {
    return (
      <div className="min-h-screen bg-[#F5F8FB] flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            {/* Success Icon */}
            <div className="flex justify-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
                <CheckCircle2
                  size={30}
                  className="text-emerald-600"
                />
              </div>
            </div>

            {/* Heading */}
            <div className="mt-6 text-center">
              <h1 className="text-2xl font-semibold text-slate-900">
                Check your email
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                If an account exists with this
                email, we've sent a password reset
                link.
              </p>

              <p className="mt-3 text-sm text-slate-500">
                The reset link will expire in{" "}
                <span className="font-medium text-slate-700">
                  30 minutes
                </span>
                .
              </p>
            </div>

            {/* Back to login */}
            <Link
              to="/login"
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              <ArrowLeft size={17} />
              Back to Login
            </Link>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            AIIA Clinical Trial Management System
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F8FB] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-700 shadow-sm">
            <Mail
              size={23}
              className="text-white"
            />
          </div>

          <h1 className="mt-4 text-2xl font-semibold text-slate-900">
            Forgot your password?
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Enter the email associated with your
            AIIA CTMS account and we'll send you a
            secure password reset link.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          {error && (
            <div className="mb-5 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
              />

              <p>{error}</p>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(
                      event.target.value
                    );

                    if (error) {
                      setError("");
                    }
                  }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  disabled={loading}
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 disabled:cursor-not-allowed disabled:bg-slate-50"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={
                loading ||
                !email.trim()
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                  Sending reset link...
                </>
              ) : (
                <>
                  Send Reset Link
                  <Send size={17} />
                </>
              )}
            </button>
          </form>

          {/* Back */}
          <div className="mt-6 border-t border-slate-100 pt-5 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-teal-700 transition hover:text-teal-800"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          AIIA Clinical Trial Management System
        </p>
      </div>
    </div>
  );
}