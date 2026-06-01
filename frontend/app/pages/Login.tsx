import type { FC } from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router"; 
import { useMutation } from "urql"; 
import { useI18n } from "../lib/i18n";
import { LOGIN_MUTATION } from "../lib/queriesNew";

const Login: FC = () => {
  const { t } = useI18n();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [{ fetching: loading }, executeMutation] = useMutation(LOGIN_MUTATION);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const result = await executeMutation({ username, password });

    if (result.error) {
      setError("Network error. Please try again.");
    } else if (result.data?.tokenAuth?.token) {
      // 1. Save the authentication token
      localStorage.setItem("token", result.data.tokenAuth.token);

      // 2. 🌟 NEW: Extract and save User Role and Department ID
      const user = result.data.tokenAuth.user;
      if (user) {
        // Save Role (Normalize to uppercase for consistency)
        localStorage.setItem("user_role", (user.role || "OFFICER").toUpperCase());
        
        // Save Department ID if it exists (for Dept Heads/Officers)
        if (user.department && user.department.id) {
          localStorage.setItem("user_dept_id", String(user.department.id));
        } else {
          // If Super Admin, remove the ID so it doesn't filter the table
          localStorage.removeItem("user_dept_id"); 
        }
      }

      // 3. Redirect to the admin dashboard
      navigate("/admin"); 
    } else {
      setError("Invalid username or password. Please try again.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-md bg-white dark:bg-[#1e2327] rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 p-8">
        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-flex items-center justify-center size-12 bg-primary/10 rounded-full text-primary mb-4 hover:bg-primary/20 transition-colors"
          >
            <span className="material-symbols-outlined text-2xl">home</span>
          </Link>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t("login.title")}
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            {t("login.subtitle")}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text" 
            placeholder="Username or Email"
            value={username}
            onChange={(e) => setUsername(e.target.value)} 
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
            required
          />

          <input
            type="password"
            placeholder={t("login.password")}
            value={password}
            onChange={(e) => setPassword(e.target.value)} 
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 rounded-lg mt-6 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Signing in..." : t("login.signIn")}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline"
          >
            {t("nav.home")}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;