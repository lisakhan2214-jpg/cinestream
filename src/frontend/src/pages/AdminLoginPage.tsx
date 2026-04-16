import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "@tanstack/react-router";
import { Lock, LogIn } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

const ADMIN_EMAIL = "a04302110@gmail.com";
const ADMIN_PASSWORD = "Try14!@";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // If already logged in, redirect immediately
  if (localStorage.getItem("adminAuth") === "true") {
    void navigate({ to: "/admin" });
    return null;
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Simulate brief loading for UX
    setTimeout(() => {
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        localStorage.setItem("adminAuth", "true");
        void navigate({ to: "/admin" });
      } else {
        setError("Invalid email or password");
        setIsLoading(false);
      }
    }, 400);
  };

  return (
    <div
      className="min-h-[80vh] flex items-center justify-center px-4"
      data-ocid="admin_login.page"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-card border border-border rounded-2xl p-8 shadow-card-dark space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl text-foreground mb-1">
                Admin Access
              </h1>
              <p className="text-muted-foreground text-sm">
                Sign in to manage CineStream content.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
                autoComplete="email"
                data-ocid="admin_login.email_input"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
                data-ocid="admin_login.password_input"
              />
            </div>

            {error && (
              <div
                className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 text-destructive text-sm text-center"
                data-ocid="admin_login.error_state"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2 py-6 text-base font-semibold"
              data-ocid="admin_login.submit_button"
            >
              <LogIn className="w-5 h-5" />
              {isLoading ? "Signing in…" : "Sign In"}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
