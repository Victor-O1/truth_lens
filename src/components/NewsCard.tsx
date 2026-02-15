import { Clock, TrendingUp } from "lucide-react";

interface NewsCardProps {
  news: {
    id: string;
    title: string;
    source: string;
    timestamp: string;
    category: string;
    image?: string;
  };
  index: number;
}

export const NewsCard = ({ news, index }: NewsCardProps) => {
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Economy: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      Environment: "bg-green-500/20 text-green-400 border-green-500/30",
      Technology: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      Infrastructure: "bg-orange-500/20 text-orange-400 border-orange-500/30",
      Healthcare: "bg-pink-500/20 text-pink-400 border-pink-500/30",
      Finance: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    };
    return colors[category] || "bg-muted text-muted-foreground";
  };

  return (
    <div
      className="bg-gradient-card rounded-2xl p-6 shadow-card border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-glow cursor-pointer group animate-in fade-in slide-in-from-right-4"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <span className={`text-sm px-4 py-1.5 rounded-full border font-medium ${getCategoryColor(news.category)}`}>
          {news.category}
        </span>
        <TrendingUp className="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      <h3 className="text-lg font-display font-semibold text-foreground mb-4 group-hover:text-primary transition-colors leading-snug">
        {news.title}
      </h3>

      <div className="flex items-center justify-between">
        <span className="text-muted-foreground font-medium">{news.source}</span>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span className="text-sm">{news.timestamp}</span>
        </div>
      </div>
    </div>
  );
};
