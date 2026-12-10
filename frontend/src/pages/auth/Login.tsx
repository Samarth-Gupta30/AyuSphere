import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";
import axios from "axios";
import {
  ArrowRight,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";

import AuthShell from "../../components/common/AuthShell";
import { useAuth } from "../../context/useAuth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] =
    useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] =
    useState(false);

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login({
        email,
        password,
      });

      navigate("/dashboard");
    } catch (error: unknown) {
      const message =
        axios.isAxiosError(error)
          ? error.response?.data?.message
          : undefined;

      setError(
        message ||
          "Sign in failed. Check your credentials and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <div className="mb-8">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1.5 dark:border-cyan-800 dark:bg-cyan-950/40">
          <ShieldCheck
            size={14}
            className="text-cyan-700 dark:text-cyan-300"
          />

          <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-cyan-800 dark:text-cyan-200">
            Secure access
          </span>
        </div>

        <h1 className="text-3xl font-black tracking-[-0.04em] text-primary sm:text-4xl">
          Welcome back.
        </h1>

        <p className="mt-3 max-w-md text-sm leading-6 text-secondary">
          Sign in to access your clinical trial
          workspace and continue managing
          active research operations.
        </p>
      </div>

      <div className="rounded-3xl border border-app bg-card p-6 shadow-[0_20px_60px_-25px_rgba(11,34,57,0.25)] transition-colors sm:p-8 dark:shadow-[0_20px_60px_-25px_rgba(0,0,0,0.45)]">
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <Field
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="you@example.com"
            icon={<Mail size={17} />}
          />

          {/* Password */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="block text-xs font-extrabold uppercase tracking-[0.12em] text-secondary">
                Password
              </label>

              <Link
                to="/forgot-password"
                className="text-xs font-bold text-cyan-700 transition hover:text-cyan-900 dark:text-cyan-300 dark:hover:text-cyan-200"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
                <LockKeyhole size={17} />
              </span>

              <input
                required
                type="password"
                value={password}
                onChange={(e) =>
                  setPassword(
                    e.target.value
                  )
                }
                placeholder="Enter your password"
                className="
                  w-full
                  rounded-xl
                  border
                  border-app
                  bg-input
                  py-3.5
                  pl-11
                  pr-4
                  text-sm
                  text-primary
                  outline-none
                  transition
                  placeholder:text-muted
                  focus:border-cyan-600
                  focus:ring-4
                  focus:ring-cyan-600/10
                "
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B2239] px-4 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#0B2239]/15 transition hover:bg-[#123A5A] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Authenticating..."
              : "Sign in"}

            {!loading && (
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-0.5"
              />
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-subtle pt-5 text-center">
          <p className="text-sm text-secondary">
            New to the workspace?{" "}
            <Link
              className="font-bold text-cyan-700 transition hover:text-cyan-900 dark:text-cyan-300 dark:hover:text-cyan-200"
              to="/register"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted">
        <ShieldCheck size={14} />
        Protected clinical workspace
      </div>
    </AuthShell>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
  placeholder,
  icon,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  icon: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-extrabold uppercase tracking-[0.12em] text-secondary">
        {label}
      </label>

      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
          {icon}
        </span>

        <input
          required
          type={type}
          value={value}
          onChange={(e) =>
            onChange(e.target.value)
          }
          placeholder={placeholder}
          className="
            w-full
            rounded-xl
            border
            border-app
            bg-input
            py-3.5
            pl-11
            pr-4
            text-sm
            text-primary
            outline-none
            transition
            placeholder:text-muted
            focus:border-cyan-600
            focus:ring-4
            focus:ring-cyan-600/10
          "
        />
      </div>
    </div>
  );
}