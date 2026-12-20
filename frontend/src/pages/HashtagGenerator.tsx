import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useAuth0 } from "@auth0/auth0-react";
import { useToast } from "@/hooks/use-toast";
import { Hash, Sparkles, Copy, Check, Loader2, Clock } from "lucide-react";

import { API_URL } from "@/lib/api";

const API = `${API_URL}/hashtags`;

const PLATFORMS = [
  { id: "instagram", label: "Instagram", count: "18 tags" },
  { id: "linkedin", label: "LinkedIn", count: "6 tags" },
  { id: "tiktok", label: "TikTok", count: "12 tags" },
  { id: "youtube", label: "YouTube", count: "15 tags" },
  { id: "twitter", label: "X / Twitter", count: "5 tags" },
] as const;

type PlatformId = (typeof PLATFORMS)[number]["id"];

interface HistoryItem {
  id: number;
  title: string;
  hashtags: string[];
  source: string;
  created_at: string;
}

const HashtagGenerator = () => {
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState<PlatformId>("instagram");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [source, setSource] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedTag, setCopiedTag] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const { user, isAuthenticated } = useAuth0();
  const { toast } = useToast();

  useEffect(() => {
    if (!isAuthenticated || !user?.email) return;

    const loadHistory = async () => {
      try {
        const res = await fetch(`${API}/${encodeURIComponent(user.email)}`);
        if (!res.ok) return;
        const data = await res.json();
        setHistory(Array.isArray(data.history) ? data.history : []);
      } catch {
        // ignore history error
      }
    };

    loadHistory();
  }, [isAuthenticated, user]);

  const handleGenerate = async (e?: React.FormEvent, overridePlatform?: PlatformId) => {
    e?.preventDefault();
    if (!title.trim()) return;

    const targetPlatform = overridePlatform ?? platform;

    if (!isAuthenticated || !user?.email) {
      toast({
        title: "Login required",
        description: "Please sign in to generate hashtags.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          email: user.email,
          platform: targetPlatform,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Generation failed",
          description: data.message || "Could not generate hashtags.",
          variant: "destructive",
        });
        return;
      }

      setHashtags(data.hashtags || []);
      setSource(data.source || null);

      if (data.log) {
        setHistory((prev) => [data.log, ...prev.slice(0, 9)]);
      }
    } catch (error) {
      console.error("Hashtag fetch failed", error);
      toast({
        title: "Network error",
        description: "Could not reach backend server.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAll = async (tags: string[] = hashtags) => {
    if (!tags.length) return;
    await navigator.clipboard.writeText(tags.join(" "));
    setCopiedAll(true);
    toast({
      title: "Copied to clipboard",
      description: `Copied ${tags.length} hashtags.`,
    });
    setTimeout(() => setCopiedAll(false), 1800);
  };

  const handleCopySingle = async (tag: string) => {
    await navigator.clipboard.writeText(tag);
    setCopiedTag(tag);
    toast({
      title: "Copied hashtag",
      description: `${tag} copied to clipboard.`,
    });
    setTimeout(() => setCopiedTag(null), 1200);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Hashtag Generator
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Generate live, platform-tailored SEO &amp; social hashtags from real search suggestions.
        </p>
      </div>

      <Card className="saas-card">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-400 ring-1 ring-purple-500/25 flex items-center justify-center">
              <Hash className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-white">
                Generate Trending Hashtags
              </CardTitle>
              <CardDescription className="text-xs">
                Pick a target platform and enter your topic or post title
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Platform Selector */}
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((p) => {
              const active = platform === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setPlatform(p.id);
                    if (title.trim() && hashtags.length > 0) {
                      handleGenerate(undefined, p.id);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? "bg-primary/20 text-white border-primary/40 shadow-sm"
                      : "border-white/[0.08] bg-white/[0.02] text-muted-foreground hover:text-white hover:bg-white/[0.05]"
                  }`}
                >
                  <span>{p.label}</span>
                  <span className="text-[10px] opacity-70">· {p.count}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Enter a topic, niche, or post title (e.g. real estate dubai)..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flex-1 bg-white/[0.03] border-white/[0.08]"
              required
            />
            <Button
              type="submit"
              className="w-full sm:w-44 hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate
                </>
              )}
            </Button>
          </form>

          {hashtags.length > 0 && (
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-white">
                    {PLATFORMS.find((p) => p.id === platform)?.label} Hashtags ({hashtags.length})
                  </h3>
                  {source && (
                    <Badge
                      variant="secondary"
                      className="text-[11px] capitalize bg-indigo-500/15 text-indigo-300 border-0"
                    >
                      {source.replace("-", " ")}
                    </Badge>
                  )}
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopyAll()}
                  className="gap-1.5 h-8 border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08]"
                >
                  {copiedAll ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy All
                    </>
                  )}
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {hashtags.map((tag, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleCopySingle(tag)}
                    title="Click to copy"
                    className="inline-flex items-center gap-1 rounded-full border border-indigo-400/25 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 hover:text-white px-3 py-1 text-xs font-medium transition-colors"
                  >
                    <span>{tag}</span>
                    {copiedTag === tag && <Check className="h-3 w-3 text-emerald-400" />}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Tip: Click any individual hashtag pill to copy it.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent History */}
      {history.length > 0 && (
        <Card className="saas-card">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-base font-bold text-white">Recent Searches</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Reuse or copy hashtag sets from your recent generations
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-white/[0.06]">
            {history.map((item) => (
              <div
                key={item.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-white truncate">{item.title}</span>
                    <Badge variant="outline" className="text-[10px] border-white/[0.1] text-muted-foreground">
                      {item.hashtags?.length || 0} tags
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {(item.hashtags || []).slice(0, 6).join(" ")}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setTitle(item.title);
                      setHashtags(item.hashtags || []);
                      setSource(item.source || null);
                    }}
                    className="h-8 text-xs text-muted-foreground hover:text-white"
                  >
                    Load
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopyAll(item.hashtags || [])}
                    className="h-8 text-xs gap-1.5 border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08]"
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default HashtagGenerator;
