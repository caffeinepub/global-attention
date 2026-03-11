import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueries } from "@tanstack/react-query";
import { BookOpen, Newspaper } from "lucide-react";
import { useState } from "react";
import type { Article, Continent } from "../backend";
import { useActor } from "../hooks/useActor";
import {
  useArticlesByContinent,
  useReadCountForContinent,
} from "../hooks/useQueries";
import { ArticleCard } from "./ArticleCard";
import { ArticleReader } from "./ArticleReader";

interface ContinentTabProps {
  continent: Continent;
  label: string;
}

export function ContinentTab({ continent, label }: ContinentTabProps) {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const { data: articles = [], isLoading } = useArticlesByContinent(continent);
  const { data: readCount = BigInt(0) } = useReadCountForContinent(continent);
  const { actor, isFetching } = useActor();

  // Fetch read status for all articles in parallel
  const readStatuses = useQueries({
    queries: articles.map((a) => ({
      queryKey: ["read", a.id],
      queryFn: async (): Promise<boolean> => {
        if (!actor) return false;
        return actor.isArticleRead(a.id);
      },
      enabled: !!actor && !isFetching,
    })),
  });

  const totalArticles = articles.length;
  const readCountNum = Number(readCount);
  const progressPercent =
    totalArticles > 0 ? (readCountNum / totalArticles) * 100 : 0;

  const continentClass = `continent-${continent.toLowerCase().replace("_", "").replace(" ", "")}`;

  return (
    <div className={`pt-4 ${continentClass}`}>
      {/* Progress panel */}
      <div
        data-ocid="continent.progress.panel"
        className="mb-6 rounded-xl border border-border bg-card p-4"
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <BookOpen className="h-4 w-4 text-primary" />
            {label} Progress
          </span>
          <span className="text-sm font-medium text-primary">
            {readCountNum} / {totalArticles} read
          </span>
        </div>
        <Progress value={progressPercent} className="h-2 bg-muted" />
        {totalArticles > 0 && readCountNum === totalArticles && (
          <p className="mt-2 text-xs font-medium text-primary">
            🎉 All caught up on {label}!
          </p>
        )}
      </div>

      {/* Article list */}
      {isLoading ? (
        <div data-ocid="article.loading_state" className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-lg" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div
          data-ocid="article.empty_state"
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center"
        >
          <Newspaper className="mb-3 h-10 w-10 text-muted-foreground" />
          <p className="font-display text-lg font-semibold text-foreground">
            No stories yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            No articles available for {label} at this time.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {articles.map((article, idx) => (
            <ArticleCard
              key={article.id}
              article={article}
              isRead={(readStatuses[idx]?.data as boolean) ?? false}
              index={idx + 1}
              onClick={() => setSelectedArticle(article)}
            />
          ))}
        </div>
      )}

      {/* Article reader overlay */}
      <ArticleReader
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
      />
    </div>
  );
}
