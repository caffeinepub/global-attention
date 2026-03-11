import { Badge } from "@/components/ui/badge";
import { Calendar, CheckCircle2, Heart, Radio } from "lucide-react";
import { motion } from "motion/react";
import type { Article } from "../backend";
import { formatDate } from "../lib/formatDate";

interface ArticleCardProps {
  article: Article;
  isRead: boolean;
  index: number;
  onClick: () => void;
}

export function ArticleCard({
  article,
  isRead,
  index,
  onClick,
}: ArticleCardProps) {
  return (
    <motion.div
      data-ocid={`article.item.${index}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className={`group relative cursor-pointer rounded-lg border border-border bg-card p-5 transition-all duration-200 hover:border-primary/40 hover:bg-card/80 hover:shadow-glow ${
        isRead ? "article-read" : ""
      }`}
      onClick={onClick}
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
    >
      {/* Read badge */}
      {isRead && (
        <span className="absolute right-4 top-4 flex items-center gap-1 text-xs text-primary">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span className="font-medium">Read</span>
        </span>
      )}

      {/* Source + Date */}
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-primary">
          <Radio className="h-3 w-3" />
          {article.source}
        </span>
        <span className="text-muted-foreground">·</span>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          {formatDate(article.date)}
        </span>
      </div>

      {/* Title */}
      <h3 className="mb-2 font-display text-lg font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
        {article.title}
      </h3>

      {/* Summary */}
      <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
        {article.summary}
      </p>

      {/* Footer */}
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="flex items-center gap-1 text-xs">
          <Heart className="h-3 w-3" />
          {article.likes.toString()}
        </Badge>
        <span className="ml-auto text-xs text-muted-foreground group-hover:text-primary transition-colors">
          Read more →
        </span>
      </div>
    </motion.div>
  );
}
