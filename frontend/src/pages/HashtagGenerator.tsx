import { useState } from "react";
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
import { Hash, Sparkles, Copy, Check, Loader2 } from "lucide-react";

const HashtagGenerator = () => {
  const [title, setTitle] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [source, setSource] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const { user, isAuthenticated } = useAuth0();

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim()) return;

    if (!isAuthenticated || !user?.email) {
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/api/hashtags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          email: user.email,
        }),
      });

      const data = await res.json();
      setHashtags(data.hashtags || []);
      setSource(data.source || null);
    } catch (error) {
      console.error("Hashtag fetch failed", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!hashtags.length) return;
    await navigator.clipboard.writeText(hashtags.join(" "));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Hashtag Generator</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Generate real-time SEO &amp; social hashtags powered by Google Trends.
        </p>
      </div>

      <Card className="saas-card">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Hash className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Generate Trending Hashtags</CardTitle>
              <CardDescription className="text-xs">
                Optimized for LinkedIn · YouTube · Instagram · TikTok
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Enter a topic, niche, or post title (e.g. B2B SaaS marketing)..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flex-1"
              required
            />
            <Button
              type="submit"
              className="w-full sm:w-44 hero-gradient text-white border-0 shadow-sm hover:opacity-95 gap-2"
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
            <div className="rounded-xl border border-border/70 bg-muted/30 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold">Trending Hashtags ({hashtags.length})</h3>
                  {source && (
                    <Badge variant="secondary" className="text-[11px] capitalize">
                      {source.replace("-", " ")}
                    </Badge>
                  )}
                </div>

                <Button size="sm" variant="outline" onClick={handleCopy} className="gap-1.5 h-8">
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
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
                    onClick={() => navigator.clipboard.writeText(tag)}
                    title="Click to copy"
                    className="rounded-full border border-primary/25 bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1 text-xs font-medium transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default HashtagGenerator;
