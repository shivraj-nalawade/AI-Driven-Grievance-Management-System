import type { FC } from "react";

const Login: FC = () => {
  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-md bg-white dark:bg-[#1e2327] rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center size-12 bg-primary/10 rounded-full text-primary mb-4">
            <span className="material-symbols-outlined text-2xl">lock</span>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Citizen Login
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Access your grievance dashboard
          </p>
        </div>

        <form className="space-y-4">
          <input
            type="email"
            placeholder="Email Address"
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
          />

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 rounded-lg mt-6 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
