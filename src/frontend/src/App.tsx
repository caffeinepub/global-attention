import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, LogIn, LogOut, User } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Continent } from "./backend";
import { ContinentTab } from "./components/ContinentTab";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useSetupArticles } from "./hooks/useQueries";

const CONTINENTS: { key: Continent; label: string; emoji: string }[] = [
  { key: Continent.Africa, label: "Africa", emoji: "🌍" },
  { key: Continent.Asia, label: "Asia", emoji: "🌏" },
  { key: Continent.Europe, label: "Europe", emoji: "🏰" },
  { key: Continent.NorthAmerica, label: "North America", emoji: "🗽" },
  { key: Continent.SouthAmerica, label: "South America", emoji: "🌿" },
  { key: Continent.Australia, label: "Australia/Oceania", emoji: "🦘" },
  { key: Continent.Antarctica, label: "Antarctica", emoji: "🧊" },
];

export default function App() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const { actor, isFetching } = useActor();
  const setupArticles = useSetupArticles();
  const setupCalledRef = useRef(false);
  const [activeTab, setActiveTab] = useState(Continent.Africa);

  const isLoggedIn = loginStatus === "success" && !!identity;
  const isLoggingIn = loginStatus === "logging-in";
  const principal = identity?.getPrincipal().toString();

  // Call setupInitialArticles once on first actor load
  useEffect(() => {
    if (actor && !isFetching && !setupCalledRef.current) {
      setupCalledRef.current = true;
      setupArticles.mutate();
    }
  }, [actor, isFetching, setupArticles]);

  return (
    <div className="grain min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 ring-1 ring-primary/30">
              <Globe className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="font-display text-xl font-semibold leading-none tracking-tight text-foreground">
                Global Attention
              </h1>
              <p className="text-xs text-muted-foreground">
                World news, all 7 continents
              </p>
            </div>
          </motion.div>

          {/* Auth */}
          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <>
                <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
                  <User className="h-3 w-3" />
                  {principal?.slice(0, 8)}...
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clear}
                  className="flex items-center gap-1.5 border-border"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                onClick={login}
                disabled={isLoggingIn}
                className="flex items-center gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <LogIn className="h-3.5 w-3.5" />
                {isLoggingIn ? "Connecting..." : "Sign In"}
              </Button>
            )}
          </div>
        </div>

        {/* Breaking news ticker */}
        <div className="overflow-hidden border-t border-border/50 bg-primary/5 py-1.5">
          <div className="flex">
            <span className="shrink-0 bg-primary px-2 py-0.5 text-xs font-bold uppercase tracking-widest text-primary-foreground">
              Live
            </span>
            <div className="flex-1 overflow-hidden">
              <p className="ticker-animate whitespace-nowrap px-3 text-xs text-foreground/70">
                🌍 Africa: Climate summit reaches landmark agreement · 🌏 Asia:
                Tech corridor expansion accelerates · 🏰 Europe: Economic
                cooperation framework signed · 🗽 North America: Infrastructure
                modernization bill advances · 🌿 South America: Amazon
                conservation milestone reached · 🦘 Australia: Renewable energy
                grid at record capacity · 🧊 Antarctica: Research stations
                expand polar monitoring
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-5xl px-4 py-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as Continent)}
            className="w-full"
          >
            {/* Tab list - scrollable */}
            <div className="mb-6 overflow-x-auto">
              <TabsList className="inline-flex h-auto min-w-full gap-1 bg-card p-1.5 sm:min-w-0">
                {CONTINENTS.map((c) => (
                  <TabsTrigger
                    key={c.key}
                    value={c.key}
                    data-ocid="nav.continent.tab"
                    className="flex shrink-0 flex-col items-center gap-0.5 rounded-md px-3 py-2 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                  >
                    <span className="text-base leading-none">{c.emoji}</span>
                    <span className="whitespace-nowrap font-medium">
                      {c.label}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {/* Tab content */}
            {CONTINENTS.map((c) => (
              <TabsContent key={c.key} value={c.key} className="mt-0">
                <ContinentTab continent={c.key} label={c.label} />
              </TabsContent>
            ))}
          </Tabs>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-border/50 py-8 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>

      <Toaster richColors position="bottom-right" />
    </div>
  );
}
