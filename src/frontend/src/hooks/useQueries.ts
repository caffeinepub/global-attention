import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Continent } from "../backend";
import { useActor } from "./useActor";

export function useSetupArticles() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async () => {
      if (!actor) return;
      await actor.setupInitialArticles();
    },
  });
}

export function useAllArticles() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["articles"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllArticles();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useArticlesByContinent(continent: Continent) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["articles", continent],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getArticlesByContinent(continent);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsArticleRead(articleId: string) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["read", articleId],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isArticleRead(articleId);
    },
    enabled: !!actor && !isFetching && !!articleId,
  });
}

export function useMarkArticleRead() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (articleId: string) => {
      if (!actor) return;
      await actor.markArticleRead(articleId);
    },
    onSuccess: (_data, articleId) => {
      queryClient.invalidateQueries({ queryKey: ["read", articleId] });
      queryClient.invalidateQueries({ queryKey: ["readCount"] });
    },
  });
}

export function useLikeArticle() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (articleId: string) => {
      if (!actor) return BigInt(0);
      return actor.likeArticle(articleId);
    },
    onSuccess: (_data, articleId) => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
      queryClient.invalidateQueries({ queryKey: ["likes", articleId] });
    },
  });
}

export function useArticleLikes(articleId: string) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["likes", articleId],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getArticleLikes(articleId);
    },
    enabled: !!actor && !isFetching && !!articleId,
  });
}

export function useReadCountForContinent(continent: Continent) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["readCount", continent],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getReadCountForContinent(continent);
    },
    enabled: !!actor && !isFetching,
  });
}
