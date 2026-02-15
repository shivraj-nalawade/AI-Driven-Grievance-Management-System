import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useMutation } from "urql";
import { gql } from "urql";

const LOGIN_MUTATION = gql`
  mutation LoginUser($username: String!, $password: String!) {
    loginUser(username: $username, password: $password) {
      user {
        id
        username
        email
      }
      success
      message
    }
  }
`;

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [result, executeMutation] = useMutation(LOGIN_MUTATION);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      console.log("Attempting login with:", { username, password: "***" });
      
      const result = await executeMutation({
        username,
        password,
      });

      console.log("Login response:", result);

      if (result.error) {
        console.error("GraphQL error:", result.error);
        setError(result.error.message || "Login failed");
        setLoading(false);
        return;
      }

      if (result.data?.loginUser?.success) {
        console.log("Login successful, redirecting to home");
        // Store user session info if needed
        localStorage.setItem('user', JSON.stringify(result.data.loginUser.user));
        navigate("/");
      } else {
        const errorMsg = result.data?.loginUser?.message || "Invalid credentials";
        console.log("Login failed:", errorMsg);
        setError(errorMsg);
      }
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.message || "An error occurred during login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-md bg-white dark:bg-[#1e2327] rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 p-8">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center size-12 bg-primary/10 rounded-full text-primary mb-4 hover:bg-primary/20 transition-colors">
            <span className="material-symbols-outlined text-2xl">home</span>
          </Link>

          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Citizen Login
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Access your grievance dashboard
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
            disabled={loading}
            required
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            required
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 rounded-lg mt-6 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link 
            to="/" 
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 underline"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
