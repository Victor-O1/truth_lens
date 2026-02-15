import { useEffect, useMemo, useState } from "react";
import { Rss } from "lucide-react";
import { NewsCard } from "./NewsCard";

interface NewsItem {
  id: string;
  title: string;
  source: string;
  timestamp: string; // humanized
  category: string;
  image?: string;
  url?: string;
}

const CATEGORIES = [
  { key: "general", label: "General" },
  { key: "business", label: "Business" },
  { key: "technology", label: "Technology" },
  { key: "science", label: "Science" },
  { key: "health", label: "Health" },
  { key: "entertainment", label: "Entertainment" },
  { key: "sports", label: "Sports" },
];

// 📰 Dummy static news dataset
const DUMMY_NEWS: NewsItem[] = [
  {
    id: "1",
    title: "India Launches New AI Mission to Boost Innovation",
    source: "The Hindu",
    timestamp: "2h ago",
    category: "Technology",
    image:
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=60",
    url: "#",
  },
  {
    id: "2",
    title: "Stock Markets Hit Record Highs Amid Economic Growth",
    source: "Economic Times",
    timestamp: "3h ago",
    category: "Business",
    image:
      "https://images.unsplash.com/photo-1559526324-593bc073d938?auto=format&fit=crop&w=800&q=60",
    url: "#",
  },
  {
    id: "3",
    title: "ISRO Announces Next Lunar Mission Timeline",
    source: "NDTV",
    timestamp: "5h ago",
    category: "Science",
    image:
      "https://images.unsplash.com/photo-1543946602-48d92f1d2394?auto=format&fit=crop&w=800&q=60",
    url: "#",
  },
  {
    id: "4",
    title: "Major Healthcare Overhaul Planned for 2026",
    source: "India Today",
    timestamp: "6h ago",
    category: "Health",
    image:
      "https://images.unsplash.com/photo-1588776814546-ec7b69388c94?auto=format&fit=crop&w=800&q=60",
    url: "#",
  },
  {
    id: "5",
    title: "Bollywood Star Announces New Environmental Initiative",
    source: "Times of India",
    timestamp: "7h ago",
    category: "Entertainment",
    image:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=60",
    url: "#",
  },
  {
    id: "6",
    title: "India Wins Cricket World Cup 2025 in Thrilling Finale",
    source: "ESPN",
    timestamp: "8h ago",
    category: "Sports",
    image:
      "https://images.unsplash.com/photo-1604937455092-6f2b36e9b61c?auto=format&fit=crop&w=800&q=60",
    url: "#",
  },
];

export const LiveNewsFeed = () => {
  const [category, setCategory] = useState<string>("general");
  const [allNews, setAllNews] = useState<NewsItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [visibleCount, setVisibleCount] = useState(0);
  const [loading, setLoading] = useState<boolean>(true);

  // Simulate loading + filtering by category
  useEffect(() => {
    setLoading(true);
    setVisibleCount(0);

    const timer = setTimeout(() => {
      const filtered =
        category === "general"
          ? DUMMY_NEWS
          : DUMMY_NEWS.filter(
              (n) => n.category.toLowerCase() === category.toLowerCase()
            );
      setAllNews(filtered);
      setLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [category]);

  // Staggered reveal animation
  useEffect(() => {
    if (!allNews.length) {
      setNews([]);
      setVisibleCount(0);
      return;
    }
    if (visibleCount < allNews.length) {
      const t = setTimeout(() => setVisibleCount((v) => v + 1), 350);
      return () => clearTimeout(t);
    }
  }, [allNews, visibleCount]);

  useEffect(() => {
    setNews(allNews.slice(0, visibleCount));
  }, [allNews, visibleCount]);

  const CategoryTabs = useMemo(
    () => (
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            onClick={() => setCategory(c.key)}
            className={[
              "px-3 py-1.5 rounded-full text-sm transition-colors border",
              category === c.key
                ? "bg-primary text-primary-foreground border-transparent shadow"
                : "bg-card hover:bg-muted border-border text-foreground/80",
            ].join(" ")}
          >
            {c.label}
          </button>
        ))}
      </div>
    ),
    [category]
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Rss className="w-8 h-8 text-primary" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full animate-pulse" />
          </div>
          <div>
            <h2 className="text-3xl font-display font-bold text-foreground">
              Live News Feed
            </h2>
            <p className="text-sm text-muted-foreground">
              Top headlines from trusted sources
            </p>
          </div>
        </div>
        <div className="hidden md:block">{CategoryTabs}</div>
      </div>

      <div className="md:hidden">{CategoryTabs}</div>

      <div className="space-y-4">
        {news.map((item, index) => (
          <NewsCard key={item.id} news={item} index={index} />
        ))}
      </div>

      {(loading || news.length === 0) && (
        <div className="text-center py-12 text-muted-foreground">
          <Rss className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>
            {loading ? "Loading latest news..." : "No headlines right now."}
          </p>
        </div>
      )}
    </div>
  );
};
