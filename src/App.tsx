import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import { ClaimInput } from "./components/ClaimInput";
import {
  ClaimsPage,
  ClaimsByLocationPage,
  CrisisPage,
  DashboardPage,
} from "./pages/Claims";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import { useAuth } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />

        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/claims" element={<ClaimsPage />} />
            <Route path="/location" element={<ClaimsByLocationPage />} />
            <Route path="/crisis" element={<CrisisPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

// export default function App() {
//   return (
//     <Router>
//       <nav className="p-4 bg-gray-200 flex gap-4">
//         <Link to="/">Claims</Link>
//         <Link to="/crisis">Crisis</Link>
//         <Link to="/location">By Location</Link>
//         <Link to="/dashboard">Dashboard</Link>
//       </nav>
//       <Routes>
//         <Route path="/" element={<ClaimsPage />} />
//         <Route path="/crisis" element={<CrisisPage />} />
//         <Route path="/location" element={<ClaimsByLocationPage />} />
//         <Route path="/dashboard" element={<DashboardPage />} />
//       </Routes>
//     </Router>
//   );
// }

// export default App;
