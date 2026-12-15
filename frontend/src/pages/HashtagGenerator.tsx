// import { useState } from "react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

// const HashtagGenerator = () => {
//   const [title, setTitle] = useState("");
//   const [hashtags, setHashtags] = useState<string[]>([]);

//   const handleGenerate = () => {
//     if (!title.trim()) return;

//     // ✅ Dummy trending hashtags (SEO-friendly)
//     const dummyHashtags = [
//       "#viral",
//       "#trending",
//       "#explore",
//       "#fyp",
//       "#seo",
//       "#contentcreator",
//       "#digitalmarketing",
//       "#reels",
//       "#youtube",
//       "#growth",
//     ];

//     setHashtags(dummyHashtags);
//   };

//   return (
//     <div className="space-y-6 animate-fade-in">
//       <div>
//         <h1 className="text-3xl font-bold">Hashtag Generator</h1>
//         <p className="text-muted-foreground">
//           Enter your video or post title to get trending SEO hashtags
//         </p>
//       </div>

//       <Card>
//         <CardHeader>
//           <CardTitle>Generate Hashtags</CardTitle>
//           <CardDescription>
//             Works for YouTube, Instagram, TikTok & LinkedIn
//           </CardDescription>
//         </CardHeader>

//         <CardContent className="space-y-4">
//           <Input
//             placeholder="Enter video or post title..."
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//           />

//           <Button onClick={handleGenerate} className="w-full">
//             Generate Hashtags
//           </Button>

//           {hashtags.length > 0 && (
//             <div className="mt-4">
//               <h3 className="font-semibold mb-2">Trending Hashtags</h3>
//               <div className="flex flex-wrap gap-2">
//                 {hashtags.map((tag, index) => (
//                   <span
//                     key={index}
//                     className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm"
//                   >
//                     {tag}
//                   </span>
//                 ))}
//               </div>
//             </div>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//   );
// };

// export default HashtagGenerator;


// backend version
// import { useState } from "react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   Card,
//   CardContent,
//   CardHeader,
//   CardTitle,
//   CardDescription,
// } from "@/components/ui/card";

// const HashtagGenerator = () => {
//   const [title, setTitle] = useState("");
//   const [hashtags, setHashtags] = useState<string[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [copied, setCopied] = useState(false);

//   const handleGenerate = async () => {
//     if (!title.trim()) return;

//     try {
//       setLoading(true);

//       const res = await fetch("http://localhost:5000/api/hashtags", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ title }),
//       });

//       const data = await res.json();
//       setHashtags(data.hashtags || []);
//     } catch (error) {
//       console.error("Hashtag fetch failed", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleCopy = async () => {
//     if (!hashtags.length) return;

//     const text = hashtags.join(" ");
//     await navigator.clipboard.writeText(text);

//     setCopied(true);
//     setTimeout(() => setCopied(false), 1500);
//   };

//   return (
//     <div className="space-y-6 animate-fade-in">
//       <div>
//         <h1 className="text-3xl font-bold">Hashtag Generator</h1>
//         <p className="text-muted-foreground">
//           Powered by Google Trends (real SEO data)
//         </p>
//       </div>

//       <Card>
//         <CardHeader>
//           <CardTitle>Generate Hashtags</CardTitle>
//           <CardDescription>
//             Works for YouTube, Instagram, TikTok & LinkedIn
//           </CardDescription>
//         </CardHeader>

//         <CardContent className="space-y-4">
//           <Input
//             placeholder="Enter video or post title..."
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//           />

//           <Button
//             onClick={handleGenerate}
//             className="w-full"
//             disabled={loading}
//           >
//             {loading ? "Generating..." : "Generate Hashtags"}
//           </Button>

//           {hashtags.length > 0 && (
//             <div className="mt-4 space-y-2">
//               <div className="flex items-center justify-between">
//                 <h3 className="font-semibold">Trending Hashtags</h3>
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   onClick={handleCopy}
//                 >
//                   {copied ? "Copied!" : "Copy"}
//                 </Button>
//               </div>

//               <div className="flex flex-wrap gap-2">
//                 {hashtags.map((tag, index) => (
//                   <span
//                     key={index}
//                     className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm"
//                   >
//                     {tag}
//                   </span>
//                 ))}
//               </div>
//             </div>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//   );
// };

// export default HashtagGenerator;



// backend with db

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useAuth0 } from "@auth0/auth0-react";

const HashtagGenerator = () => {
  const [title, setTitle] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [source, setSource] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const { user, isAuthenticated } = useAuth0();

  const handleGenerate = async () => {
    if (!title.trim()) return;

    if (!isAuthenticated || !user?.email) {
      alert("Please login first");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/api/hashtags", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          email: user.email, // ✅ REQUIRED by backend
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
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">Hashtag Generator</h1>
        <p className="text-muted-foreground">
          Real-time SEO hashtags powered by Google Trends
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Generate Hashtags</CardTitle>
          <CardDescription>
            YouTube · Instagram · TikTok · LinkedIn
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <Input
            placeholder="Enter video or post title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <Button
            onClick={handleGenerate}
            className="w-full"
            disabled={loading}
          >
            {loading ? "Generating..." : "Generate Hashtags"}
          </Button>

          {hashtags.length > 0 && (
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Trending Hashtags</h3>
                <Button size="sm" variant="outline" onClick={handleCopy}>
                  {copied ? "Copied!" : "Copy"}
                </Button>
              </div>

              {source && (
                <p className="text-xs text-muted-foreground">
                  Source:{" "}
                  <span className="font-medium capitalize">
                    {source.replace("-", " ")}
                  </span>
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                {hashtags.map((tag, index) => (
                  <span
                    key={index}
                    className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm"
                  >
                    {tag}
                  </span>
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

