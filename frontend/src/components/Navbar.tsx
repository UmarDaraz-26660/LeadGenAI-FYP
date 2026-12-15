// import { Button } from "@/components/ui/button";
// import { Search } from "lucide-react";
// import { useAuth0 } from "@auth0/auth0-react";

// const Navbar = () => {
//   const { loginWithRedirect, isAuthenticated, logout, user } = useAuth0();

//   return (
//     <nav className="border-b border-border bg-card">
//       <div className="container mx-auto px-4 py-4 flex items-center justify-between">
//         <div className="flex items-center gap-2">
//           <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
//             <Search className="h-4 w-4 text-primary-foreground" />
//           </div>
//           <span className="font-bold text-xl">LeadGen AI</span>
//         </div>

//         <div className="hidden md:flex items-center gap-8">
//           <a href="#features" className="text-sm font-medium hover:text-primary transition-colors">
//             Features
//           </a>
//           <a href="#how-it-works" className="text-sm font-medium hover:text-primary transition-colors">
//             How It Works
//           </a>
//           <a href="#pricing" className="text-sm font-medium hover:text-primary transition-colors">
//             Pricing
//           </a>
//         </div>

//         <div className="flex items-center gap-4">

//           {!isAuthenticated ? (
//             <Button size="sm" onClick={() => loginWithRedirect()}>
//               Get Started Free
//             </Button>
//           ) : (
//             <Button
//               size="sm"
//               variant="outline"
//               onClick={() =>
//                 logout({ logoutParams: { returnTo: window.location.origin } })
//               }
//             >
//               Logout ({user?.given_name || "User"})
//             </Button>
//           )}

//         </div>
//       </div>
//     </nav>
//   );
// };

// export default Navbar;


import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { useAuth0 } from "@auth0/auth0-react";
import { useEffect } from "react";

const Navbar = () => {
  const { loginWithRedirect, isAuthenticated, logout, user } = useAuth0();

  const saveUserToBackend = async (user: any) => {
    try {
      await fetch("http://localhost:5000/api/users/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          auth0_id: user.sub,
          name: user.name || user.nickname,
          email: user.email,
          picture: user.picture,
        }),
      });
    } catch (err) {
      console.error("❌ Failed to save user:", err);
    }
  };

  // 🔥 Save user after login automatically
  useEffect(() => {
    if (isAuthenticated && user) {
      saveUserToBackend(user);
    }
  }, [isAuthenticated, user]);

  return (
    <nav className="border-b border-border bg-card">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Search className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-xl">LeadGen AI</span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm font-medium hover:text-primary transition-colors">
            Features
          </a>
          <a href="#how-it-works" className="text-sm font-medium hover:text-primary transition-colors">
            How It Works
          </a>
          <a href="#pricing" className="text-sm font-medium hover:text-primary transition-colors">
            Pricing
          </a>
        </div>

        <div className="flex items-center gap-4">
          {!isAuthenticated ? (
            <Button size="sm" onClick={() => loginWithRedirect()}>
              Get Started Free
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                logout({ logoutParams: { returnTo: window.location.origin } })
              }
            >
              Logout ({user?.given_name || "User"})
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

