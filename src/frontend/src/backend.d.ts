import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Article {
    id: string;
    title: string;
    source: string;
    date: Time;
    continent: Continent;
    likes: bigint;
    summary: string;
}
export enum Continent {
    Africa = "Africa",
    Antarctica = "Antarctica",
    Asia = "Asia",
    Europe = "Europe",
    SouthAmerica = "SouthAmerica",
    Australia = "Australia",
    NorthAmerica = "NorthAmerica"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    /**
     * / Add a new article (content creator/admin only)
     */
    addArticle(title: string, summary: string, source: string, date: Time, continent: Continent): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    /**
     * / Get all articles
     */
    getAllArticles(): Promise<Array<Article>>;
    /**
     * / Get number of likes for an article
     */
    getArticleLikes(articleId: string): Promise<bigint>;
    /**
     * / Get all articles for a continent
     */
    getArticlesByContinent(continent: Continent): Promise<Array<Article>>;
    getCallerUserRole(): Promise<UserRole>;
    /**
     * / Get all continents
     */
    getContinents(): Promise<Array<Continent>>;
    /**
     * / Get count of read articles for a continent for the caller
     */
    getReadCountForContinent(continent: Continent): Promise<bigint>;
    getTotalArticles(): Promise<bigint>;
    /**
     * / Get read status for an article by caller
     */
    isArticleRead(articleId: string): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    /**
     * / Like/upvote an article
     */
    likeArticle(articleId: string): Promise<bigint>;
    /**
     * / Mark article as read for the caller
     */
    markArticleRead(articleId: string): Promise<void>;
    setupInitialArticles(): Promise<void>;
}
