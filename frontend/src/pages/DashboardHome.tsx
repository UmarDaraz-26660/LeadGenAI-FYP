// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// import { BarChart3, Users, Mail, TrendingUp } from "lucide-react";

// const DashboardHome = () => {
//   const stats = [
//     { title: "Total Leads", value: "1,234", icon: Users, trend: "+12.3%" },
//     { title: "Active Campaigns", value: "8", icon: Mail, trend: "+2" },
//     { title: "Open Rate", value: "42.5%", icon: TrendingUp, trend: "+5.2%" },
//     { title: "Conversions", value: "156", icon: BarChart3, trend: "+8.1%" },
//   ];

//   return (
//     <div className="space-y-8 animate-fade-in">
//       <div>
//         <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
//         <p className="text-muted-foreground">Welcome back! Here's what's happening with your leads.</p>
//       </div>

//       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
//         {stats.map((stat) => (
//           <Card key={stat.title} className="hover:shadow-lg transition-shadow">
//             <CardHeader className="flex flex-row items-center justify-between pb-2">
//               <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
//               <stat.icon className="h-4 w-4 text-muted-foreground" />
//             </CardHeader>
//             <CardContent>
//               <div className="text-2xl font-bold">{stat.value}</div>
//               <p className="text-xs text-success mt-1">{stat.trend} from last month</p>
//             </CardContent>
//           </Card>
//         ))}
//       </div>

//       <div className="grid gap-6 md:grid-cols-2">
//         <Card>
//           <CardHeader>
//             <CardTitle>Quick Actions</CardTitle>
//             <CardDescription>Get started with common tasks</CardDescription>
//           </CardHeader>
//           <CardContent className="space-y-2">
//             <a
//               href="/dashboard/scraper"
//               className="block p-3 rounded-lg hover:bg-muted transition-colors"
//             >
//               <div className="font-medium">Scrape New Leads</div>
//               <div className="text-sm text-muted-foreground">Find companies in your target market</div>
//             </a>
//             <a
//               href="/dashboard/sequences"
//               className="block p-3 rounded-lg hover:bg-muted transition-colors"
//             >
//               <div className="font-medium">Create Email Sequence</div>
//               <div className="text-sm text-muted-foreground">Set up automated outreach campaigns</div>
//             </a>
//           </CardContent>
//         </Card>

//         <Card>
//           <CardHeader>
//             <CardTitle>Recent Activity</CardTitle>
//             <CardDescription>Your latest actions</CardDescription>
//           </CardHeader>
//           <CardContent className="space-y-3">
//             <div className="flex items-start gap-3">
//               <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
//                 <Users className="h-4 w-4 text-primary" />
//               </div>
//               <div className="flex-1">
//                 <div className="text-sm font-medium">100 leads scraped</div>
//                 <div className="text-xs text-muted-foreground">2 hours ago</div>
//               </div>
//             </div>
//             <div className="flex items-start gap-3">
//               <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
//                 <Mail className="h-4 w-4 text-accent" />
//               </div>
//               <div className="flex-1">
//                 <div className="text-sm font-medium">New email sequence started</div>
//                 <div className="text-xs text-muted-foreground">5 hours ago</div>
//               </div>
//             </div>
//             <div className="flex items-start gap-3">
//               <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
//                 <BarChart3 className="h-4 w-4 text-success" />
//               </div>
//               <div className="flex-1">
//                 <div className="text-sm font-medium">Exported 250 leads to CSV</div>
//                 <div className="text-xs text-muted-foreground">Yesterday</div>
//               </div>
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// };

// export default DashboardHome;



import { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BarChart3, Users, Mail, TrendingUp } from "lucide-react";

const API = "http://localhost:5000/api";

const DashboardHome = () => {
  const { user, isAuthenticated } = useAuth0();

  const [stats, setStats] = useState<any>(null);
  const [activities, setActivities] = useState<any[]>([]);

  useEffect(() => {
    if (!isAuthenticated || !user?.email) return;

    const fetchDashboard = async () => {
      try {
        const res = await fetch(`${API}/dashboard/${user.email}`);
        const data = await res.json();

        setStats(data.stats);
        setActivities(data.activities);

      } catch (err) {
        console.log("Dashboard error", err);
      }
    };

    fetchDashboard();
  }, [user, isAuthenticated]);

  if (!stats) {
    return <div className="p-6">Loading dashboard...</div>;
  }

  const cards = [
    {
      title: "Total Leads",
      value: stats.totalLeads,
      icon: Users,
    },
    {
      title: "Campaigns",
      value: stats.campaigns,
      icon: Mail,
    },
    {
      title: "Validations",
      value: stats.validations,
      icon: TrendingUp,
    },
    {
      title: "Open Rate",
      value: stats.openRate,
      icon: BarChart3,
    },
  ];

  return (
    <div className="space-y-8">

      <h1 className="text-3xl font-bold">Dashboard</h1>

      {/* ===== STATS ===== */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {cards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row justify-between">
              <CardTitle className="text-sm">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4" />
            </CardHeader>

            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ===== RECENT ACTIVITY ===== */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>

        <CardContent className="space-y-3">
          {activities.map((a, i) => (
            <div key={i} className="border-b pb-2">
              <div className="text-sm font-medium">{a.title}</div>
              <div className="text-xs text-gray-500">
                {new Date(a.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

    </div>
  );
};

export default DashboardHome;
