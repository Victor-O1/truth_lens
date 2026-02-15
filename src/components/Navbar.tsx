import { useState, Fragment } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

import {
  Shield,
  Menu,
  Home,
  FileText,
  MapPin,
  Activity,
  LayoutDashboard,
  LogIn,
  UserPlus,
  LogOut,
  User as UserIcon,
} from "lucide-react";

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, token, logout } = useAuth();

  const links = [
    { to: "/", label: "Home", icon: Home },
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/claims", label: "Claims", icon: FileText },
    { to: "/location", label: "By Location", icon: MapPin },
    { to: "/crisis", label: "Crisis Feed", icon: Activity },
    // Include /auth if you actually use the combined page:
    // { to: "/auth", label: "Auth", icon: LogIn },
  ];

  const authLinks = [
    { to: "/login", label: "Sign In", icon: LogIn },
    { to: "/signup", label: "Sign Up", icon: UserPlus },
  ];

  const isActive = (path: string) =>
    location.pathname === path ||
    (path !== "/" && location.pathname.startsWith(path));

  const handleLogout = () => {
    try {
      logout?.();
    } catch (_) {}
    navigate("/login");
  };

  const DesktopLinks = () => (
    <div className="hidden md:flex items-center gap-1">
      {links.map(({ to, label }) => (
        <Button
          key={to}
          variant="ghost"
          onClick={() => navigate(to)}
          className={`px-3 ${isActive(to) ? "bg-muted" : ""}`}
        >
          {label}
        </Button>
      ))}
    </div>
  );

  const DesktopAuth = () => (
    <div className="hidden md:flex items-center gap-3">
      {!user ? (
        <Fragment>
          <Button
            variant="outline"
            onClick={() => navigate("/login")}
            className="gap-2 border-border hover:bg-muted"
          >
            <LogIn className="w-4 h-4" />
            Sign In
          </Button>
          <Button
            onClick={() => navigate("/signup")}
            className="gap-2 bg-gradient-news hover:opacity-90 transition-opacity shadow-glow"
          >
            <UserPlus className="w-4 h-4" />
            Sign Up
          </Button>
        </Fragment>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2">
              <UserIcon className="w-4 h-4" />
              {user.name || "Account"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="truncate">
              {user.email || "Signed in"}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/dashboard")}>
              <LayoutDashboard className="w-4 h-4 mr-2" />
              Dashboard
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/claims")}>
              <FileText className="w-4 h-4 mr-2" />
              Claims
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/location")}>
              <MapPin className="w-4 h-4 mr-2" />
              By Location
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/crisis")}>
              <Activity className="w-4 h-4 mr-2" />
              Crisis Feed
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-red-600">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );

  const MobileMenu = () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="md:hidden gap-2">
          <Menu className="w-5 h-5" />
          Menu
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80">
        <div className="mt-6 space-y-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-news flex items-center justify-center shadow-glow">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-lg font-display font-semibold">TruthGuard</p>
              <p className="text-xs text-muted-foreground">
                Verify. Trust. Know.
              </p>
            </div>
          </div>

          {/* Primary links */}
          <div className="space-y-1">
            {links.map(({ to, label, icon: Icon }) => (
              <Button
                key={to}
                variant={isActive(to) ? "secondary" : "ghost"}
                className="w-full justify-start gap-2"
                onClick={() => navigate(to)}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Button>
            ))}
          </div>

          <div className="border-t border-border my-3" />

          {/* Auth section */}
          {!user ? (
            <div className="grid grid-cols-2 gap-2">
              {authLinks.map(({ to, label, icon: Icon }) => (
                <Button
                  key={to}
                  onClick={() => navigate(to)}
                  className={`gap-2 ${
                    to === "/signup"
                      ? "bg-gradient-news shadow-glow hover:opacity-90"
                      : ""
                  }`}
                  variant={to === "/signup" ? "default" : "outline"}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="text-sm text-muted-foreground">
                Signed in as{" "}
                <span className="font-medium">{user.name || user.email}</span>
              </div>
              <Button
                variant="destructive"
                className="gap-2"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );

  return (
    <nav className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-3"
            aria-label="Go to home"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-news flex items-center justify-center shadow-glow">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-display font-bold bg-gradient-news bg-clip-text text-transparent">
                TruthGuard
              </h1>
              <p className="text-xs text-muted-foreground">
                Verify. Trust. Know.
              </p>
            </div>
          </button>

          {/* Desktop: links + auth */}
          <div className="flex items-center gap-3">
            <DesktopLinks />
            <DesktopAuth />
            {/* Mobile hamburger */}
            <MobileMenu />
          </div>
        </div>
      </div>
    </nav>
  );
};
