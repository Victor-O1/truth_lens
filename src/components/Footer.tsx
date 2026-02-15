export const Footer = () => {
  return (
    <footer className="border-t border-border mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            ✅ Powered by <span className="font-semibold text-foreground">ML Model</span> + <span className="font-semibold text-foreground">Real-time News</span>
          </p>
          <p className="text-xs text-muted-foreground">
            🌍 Aggregating news from trusted Indian & Global sources
          </p>
        </div>
      </div>
    </footer>
  );
};
