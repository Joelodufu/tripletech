import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Card } from "../ui/card";
import logo from "figma:asset/c5d1d92c8bc78f0833e7681fe08345760eeade88.png";

interface AdminLoginProps {
  onLogin: (token: string) => void;
}

// Use relative API base so Vite dev proxy (configured in vite.config.ts) can forward requests to the backend.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export function AdminLogin({ onLogin }: AdminLoginProps) {
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    console.log("Starting submission...");

    try {
      if (isSignup) {
        // Create new admin user
        console.log("Attempting to create new admin user...");
        const response = await fetch(`${API_BASE_URL}/admin/signup`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            name: formData.name
          })
        });

        // Log response status and body
        console.log("Signup response status:", response.status);
        const text = await response.text();
        let data: any = {};
        if (text) {
          try {
            data = JSON.parse(text);
            console.log("Signup response data:", data);
          } catch (err) {
            console.warn("Signup response not JSON:", err);
          }
        }

        if (!response.ok) {
          throw new Error(
            data?.error ||
              `Failed to create admin account (status ${response.status})`
          );
        }

        // After successful signup, the backend returns a token
        if (data.token) {
          console.log("Admin user created successfully. Token received.");
          localStorage.setItem("admin_token", data.token);
          onLogin(data.token);
        } else {
          throw new Error("No token received from server");
        }
      } else {
        // Sign in
        console.log("Starting Login process...");

        const loginUrl = `${API_BASE_URL}/admin/login`;
        console.log("Posting login to:", loginUrl);
        const response = await fetch(loginUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password
          })
        });

        // Log response status and body
        console.log("Login response status:", response.status);
        const text = await response.text();
        let data: any = {};
        if (text) {
          try {
            data = JSON.parse(text);
            console.log("Login response data:", data);
          } catch (err) {
            console.warn("Login response not JSON:", err);
          }
        }

        if (!response.ok) {
          throw new Error(
            data?.error || `Invalid credentials (status ${response.status})`
          );
        }

        if (data.token) {
          console.log("Login successful. Token received.");
          localStorage.setItem("admin_token", data.token);
          onLogin(data.token);
        } else {
          throw new Error("No token received from server");
        }
      }
    } catch (err: any) {
      console.error("Authentication error:", err);
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
      console.log("Submission finished.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-950 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <div className="flex items-center justify-center gap-3 mb-8">
          <img
            src={logo}
            alt="Tr3ple-Tech Logo"
            className="h-16 w-16 object-contain"
          />
          <div>
            <div className="text-2xl text-blue-900">Tr3ple-Tech</div>
            <div className="text-sm text-gray-600">Admin Panel</div>
          </div>
        </div>

        <h2 className="text-2xl text-center mb-6 text-blue-900">
          {isSignup ? "Create Admin Account" : "Admin Login"}
        </h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div>
              <Input
                type="text"
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </div>
          )}
          <div>
            <Input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />
          </div>
          <div>
            <Input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              required
              minLength={6}
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700"
            disabled={loading}
          >
            {loading ? "Processing..." : isSignup ? "Create Account" : "Login"}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <button
            onClick={() => {
              setIsSignup(!isSignup);
              setError("");
            }}
            className="text-red-600 hover:underline"
          >
            {isSignup
              ? "Already have an account? Login"
              : "Need an account? Sign up"}
          </button>
        </div>
      </Card>
    </div>
  );
}
