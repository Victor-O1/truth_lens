import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, ArrowLeft, UserPlus } from "lucide-react";
import { toast } from "sonner";

export default function SignupPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
    sex: "",
    location: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await axios.post("http://localhost:5000/auth/signup", form);
      toast.success("Signup successful! Please log in.");
      navigate("/login");
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Signup failed. Email may already exist.";
      try {
        toast.error(message);
      } catch {
        alert(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background gradient + texture */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />

      <div className="w-full max-w-md relative z-10">
        <Button
          variant="ghost"
          onClick={() => navigate("/login")}
          className="mb-6 gap-2"
          type="button"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Login
        </Button>

        <div className="bg-gradient-card rounded-2xl p-8 shadow-card border border-border">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 rounded-xl bg-gradient-news flex items-center justify-center shadow-glow">
              <UserPlus className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground">
                Create Account
              </h1>
              <p className="text-sm text-muted-foreground">
                Fill in your details to get started
              </p>
            </div>
          </div>

          <form onSubmit={handleSignup} className="space-y-6">
            {Object.entries(form).map(([field, value]) => (
              <div key={field} className="space-y-2">
                <Label htmlFor={field} className="capitalize text-base">
                  {field}
                </Label>
                <Input
                  id={field}
                  type={
                    field === "password"
                      ? "password"
                      : field === "age"
                      ? "number"
                      : "text"
                  }
                  placeholder={`Enter ${field}`}
                  value={value}
                  onChange={(e) =>
                    setForm({ ...form, [field]: e.target.value })
                  }
                  required={["name", "email", "password"].includes(field)}
                  className="h-12 text-base"
                />
              </div>
            ))}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 text-lg font-display font-semibold bg-gradient-news hover:opacity-90 transition-opacity shadow-glow"
            >
              {isLoading ? "Creating Account..." : "Sign Up"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Already have an account?{" "}
              <span className="text-primary font-semibold">Sign In</span>
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          By signing up, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
