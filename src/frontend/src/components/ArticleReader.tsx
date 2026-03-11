import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Heart,
  LogIn,
  Radio,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Article } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useArticleLikes,
  useIsArticleRead,
  useLikeArticle,
  useMarkArticleRead,
} from "../hooks/useQueries";
import { formatDate } from "../lib/formatDate";

interface ArticleReaderProps {
  article: Article | null;
  onClose: () => void;
}

export function ArticleReader({ article, onClose }: ArticleReaderProps) {
  const [localLikes, setLocalLikes] = useState<bigint | null>(null);
  const { login, loginStatus, identity } = useInternetIdentity();

  const isLoggedIn = loginStatus === "success" && !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  const { data: isRead = false } = useIsArticleRead(article?.id ?? "");
  const { data: liveLikes } = useArticleLikes(article?.id ?? "");
  const markRead = useMarkArticleRead();
  const likeArticle = useLikeArticle();

  const displayLikes = localLikes ?? liveLikes ?? article?.likes ?? BigInt(0);

  const handleDoneReading = async () => {
    if (!article) return;
    try {
      await markRead.mutateAsync(article.id);
      toast.success("Article marked as read!");
      onClose();
    } catch {
      toast.error("Failed to mark as read. Please try again.");
    }
  };

  const handleLike = async () => {
    if (!article) return;
    try {
      const newCount = await likeArticle.mutateAsync(article.id);
      if (newCount !== undefined) setLocalLikes(newCount);
      toast.success("Liked!");
    } catch {
      toast.error("Failed to like. Please try again.");
    }
  };

  return (
    <AnimatePresence>
      {article && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col bg-background"
          initial={{ opacity: 0, x: "100%" }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          {/* Top bar */}
          <header className="flex items-center justify-between border-b border-border px-4 py-3">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-md p-1 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-2xl px-6 py-8">
              {/* Meta */}
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-widest text-primary">
                  <Radio className="h-3.5 w-3.5" />
                  {article.source}
                </span>
                <Separator orientation="vertical" className="h-4" />
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(article.date)}
                </span>
                {isRead && (
                  <Badge className="ml-auto flex items-center gap-1 bg-primary/20 text-primary">
                    <CheckCircle2 className="h-3 w-3" />
                    Already Read
                  </Badge>
                )}
              </div>

              {/* Title */}
              <h1 className="mb-6 font-display text-3xl font-semibold leading-tight text-foreground md:text-4xl">
                {article.title}
              </h1>

              <Separator className="mb-6" />

              {/* Body */}
              <div className="prose prose-invert max-w-none">
                <p className="text-base leading-8 text-foreground/90">
                  {article.summary}
                </p>

                <p className="mt-4 text-base leading-8 text-muted-foreground">
                  This developing story continues to unfold across the region,
                  with local authorities and international observers closely
                  monitoring the situation. Analysts suggest that the
                  implications of these events could have far-reaching
                  consequences for both regional stability and global diplomatic
                  relations.
                </p>
                <p className="mt-4 text-base leading-8 text-muted-foreground">
                  Community leaders and stakeholders have begun convening
                  emergency sessions to address the immediate needs of those
                  affected. Aid organizations are mobilizing resources while
                  governments work to coordinate their response efforts through
                  established multilateral frameworks.
                </p>
              </div>

              {/* Like section */}
              <div className="mt-8 flex items-center gap-4">
                <Button
                  data-ocid="article.like_button"
                  variant="outline"
                  size="sm"
                  onClick={handleLike}
                  disabled={likeArticle.isPending}
                  className="flex items-center gap-2 border-border hover:border-primary/60 hover:text-primary"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      likeArticle.isPending ? "animate-pulse" : ""
                    }`}
                  />
                  <span>{displayLikes.toString()} likes</span>
                </Button>
                <span className="text-xs text-muted-foreground">
                  Found this useful? Give it a like.
                </span>
              </div>
            </div>
          </div>

          {/* DONE READING — pinned to bottom */}
          <div className="border-t border-border bg-card/80 px-6 py-4 backdrop-blur">
            <div className="mx-auto max-w-2xl">
              {isRead ? (
                <div className="flex items-center justify-center gap-2 rounded-lg bg-primary/10 py-3 text-primary">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-semibold">
                    You've read this article
                  </span>
                </div>
              ) : isLoggedIn ? (
                <Button
                  data-ocid="article.done_button"
                  size="lg"
                  className="w-full bg-primary text-primary-foreground font-semibold text-base hover:bg-primary/90 shadow-glow transition-all"
                  onClick={handleDoneReading}
                  disabled={markRead.isPending}
                >
                  {markRead.isPending ? (
                    "Saving..."
                  ) : (
                    <>
                      <CheckCircle2 className="mr-2 h-5 w-5" />
                      Done Reading
                    </>
                  )}
                </Button>
              ) : (
                <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-muted/40 px-4 py-4 sm:flex-row sm:justify-between">
                  <p className="text-sm text-muted-foreground text-center sm:text-left">
                    Sign in to track your reading progress
                  </p>
                  <Button
                    data-ocid="article.signin_button"
                    size="sm"
                    onClick={login}
                    disabled={isLoggingIn}
                    className="shrink-0 bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <LogIn className="mr-1.5 h-3.5 w-3.5" />
                    {isLoggingIn ? "Connecting..." : "Sign In"}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
