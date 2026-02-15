import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Search } from "lucide-react";

interface ClaimInputProps {
  onAnalyze: (claim: string) => void;
  isAnalyzing: boolean;
}

export const ClaimInput = ({ onAnalyze, isAnalyzing }: ClaimInputProps) => {
  const [claim, setClaim] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (claim.trim()) {
      onAnalyze(claim.trim());
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-gradient-card rounded-2xl p-8 shadow-card border border-border">
          <label htmlFor="claim" className="block text-xl font-display font-semibold mb-4 text-foreground">
            ✍️ Enter Your News Claim
          </label>
          <Textarea
            id="claim"
            value={claim}
            onChange={(e) => setClaim(e.target.value)}
            placeholder="Example: 'The Indian government has announced a new cryptocurrency policy...'"
            className="min-h-[160px] text-lg resize-none bg-input border-border focus:ring-2 focus:ring-primary"
            disabled={isAnalyzing}
          />
        </div>
        
        <Button
          type="submit"
          disabled={!claim.trim() || isAnalyzing}
          className="w-full py-7 text-xl font-display font-semibold bg-gradient-news hover:opacity-90 transition-opacity shadow-glow rounded-xl"
        >
          <Search className="w-6 h-6 mr-3" />
          {isAnalyzing ? "Analyzing..." : "Verify This Claim"}
        </Button>
      </form>
    </div>
  );
};
