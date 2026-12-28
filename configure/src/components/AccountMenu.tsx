import { useState } from "react";
import type { FormEvent } from "react";
import { LogIn, LogOut, UserPlus, ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AccountMenuProps {
  variant?: "sidebar" | "header";
}

export function AccountMenu({ variant = "header" }: AccountMenuProps) {
  const { user, initializing, login, register, logout } = useAuth();
  const { toast } = useToast();

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setUsername("");
    setPassword("");
    setConfirmPassword("");
    setError("");
  };

  const openDialog = (nextMode: "login" | "register") => {
    setMode(nextMode);
    setError("");
    setOpen(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (mode === "register" && password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "login") {
        await login(username, password);
        toast({
          title: "Welcome back",
          description: "Your saved settings have been loaded.",
        });
      } else {
        await register(username, password);
        toast({
          title: "Account created",
          description: "Your settings will now be saved to your account.",
        });
      }
      setOpen(false);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (initializing) {
    return variant === "sidebar" ? (
      <div className="h-14 w-full animate-pulse rounded-xl bg-white/5" />
    ) : (
      <div className="h-9 w-28 animate-pulse rounded-lg bg-slate-100" />
    );
  }

  if (user) {
    const initials = user.username.slice(0, 2).toUpperCase();

    if (variant === "sidebar") {
      return (
        <div className="w-full rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-blue-500 text-xs font-semibold text-white shadow-lg shadow-primary/30">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{user.username}</p>
              <p className="flex items-center gap-1 text-[11px] text-emerald-300/90">
                <ShieldCheck className="h-3 w-3" /> Settings synced
              </p>
            </div>
            <button
              type="button"
              onClick={() => logout()}
              title="Sign out"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-blue-500 text-xs font-semibold text-white shadow-sm">
          {initials}
        </div>
        <div className="hidden leading-tight sm:block">
          <p className="text-sm font-medium text-slate-800">{user.username}</p>
          <p className="text-[11px] text-emerald-600">Settings synced</p>
        </div>
        <button
          type="button"
          onClick={() => logout()}
          title="Sign out"
          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <>
      {variant === "sidebar" ? (
        <button
          type="button"
          onClick={() => openDialog("login")}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
        >
          <LogIn className="h-4 w-4" /> Sign in / Register
        </button>
      ) : (
        <Button
          size="sm"
          variant="outline"
          onClick={() => openDialog("login")}
          className="rounded-lg"
        >
          <LogIn className="h-4 w-4" /> Sign in
        </Button>
      )}

      <Dialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if (!value) resetForm();
        }}
      >
        <DialogContent className="w-[92%] rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              {mode === "login" ? (
                <LogIn className="h-5 w-5 text-primary" />
              ) : (
                <UserPlus className="h-5 w-5 text-primary" />
              )}
              {mode === "login" ? "Sign in" : "Create an account"}
            </DialogTitle>
            <DialogDescription>
              {mode === "login"
                ? "Sign in to load and save your addon settings on this server."
                : "Create an account to keep your addon settings saved across sessions and devices."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="account-username">Username</Label>
              <Input
                id="account-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="3-32 characters (letters, numbers, . _ -)"
                autoComplete="username"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="account-password">Password</Label>
              <Input
                id="account-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
              />
            </div>
            {mode === "register" && (
              <div className="space-y-2">
                <Label htmlFor="account-password-confirm">Confirm password</Label>
                <Input
                  id="account-password-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
            )}

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full rounded-lg" disabled={isSubmitting}>
              {isSubmitting
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}
            </Button>

            <p className="text-center text-sm text-slate-500">
              {mode === "login" ? (
                <>
                  Don't have an account?{" "}
                  <button
                    type="button"
                    className="font-medium text-primary hover:underline"
                    onClick={() => {
                      setMode("register");
                      setError("");
                    }}
                  >
                    Register
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    className="font-medium text-primary hover:underline"
                    onClick={() => {
                      setMode("login");
                      setError("");
                    }}
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default AccountMenu;
