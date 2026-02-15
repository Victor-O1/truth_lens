import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Header } from "@/components/Header";
import { ClaimInput } from "@/components/ClaimInput";
import { LiveNewsFeed } from "@/components/LiveNewsFeed";
import { Footer } from "@/components/Footer";
import { toast } from "sonner";
import { ClaimsPageWithoutNav } from "./Claims";

const Index = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [ans_received, setAnsReceived] = useState(false);
  const [answer, setAnswer] = useState("");
  const handleAnalyze = async (claim: string) => {
    setIsAnalyzing(true);

    try {
      // TODO: Replace with your ML model API endpoint
      const response = await fetch("http://127.0.0.1:8000/api/agent/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: claim, max_results: 1 }),
      });
      const result = await response.json();
      console.log(result);
      if (result) {
        setAnsReceived(true);
        setAnswer(result.answer);
      } else {
        toast.info("Ready to verify!", {
          description: "Connect your ML model API to verify this claim",
        });
      }
      console.log("Claim to verify:", claim);
    } catch (error) {
      console.error("Verification failed:", error);
      toast.error("Failed to verify claim");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <Header />

      <main className="flex-1 container mx-auto px-6 py-16 max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left Column - Claim Verification */}
          <div className="space-y-8">
            {/* <ClaimInput onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} /> */}
            <ClaimsPageWithoutNav />
            <div className="bg-gradient-card rounded-2xl p-8 border border-border shadow-card">
              {ans_received ? (
                <>
                  <h3 className="text-xl font-display font-semibold mb-4 flex items-center gap-3">
                    <span className="text-3xl">🤖</span>
                    ML Model's Analysis
                  </h3>
                  <div>
                    <p className="text-foreground leading-relaxed">{answer}</p>
                  </div>
                </>
              ) : (
                <>
                  {" "}
                  <h3 className="text-xl font-display font-semibold mb-4 flex items-center gap-3">
                    <span className="text-3xl">🤖</span>
                    ML Model Integration
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Your ML model will analyze the claim and provide
                    verification results here. The system is ready to receive
                    data from your model API endpoint.
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Right Column - Live News Feed */}
          <div>
            <LiveNewsFeed />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
