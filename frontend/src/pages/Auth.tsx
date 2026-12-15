// import React from "react";
// import { useAuth0 } from "@auth0/auth0-react";

// const Auth = () => {
//   const { loginWithRedirect, logout, user, isAuthenticated, isLoading } =
//     useAuth0();

//   if (isLoading)
//     return (
//       <div className="flex justify-center items-center h-screen bg-gray-50">
//         <div className="animate-spin h-10 w-10 border-4 border-gray-300 border-t-black rounded-full"></div>
//       </div>
//     );

//   return (
//     <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 px-4">
//       <div className="bg-white shadow-2xl p-8 rounded-2xl w-full max-w-md transition-all duration-300 hover:shadow-xl">
        
//         {/* ===========================
//               LOGGED-IN VIEW
//         ============================ */}
//         {isAuthenticated ? (
//           <div className="text-center">
//             <img
//               src={user.picture}
//               alt={user.name}
//               className="w-24 h-24 rounded-full mx-auto mb-3 shadow-md"
//             />

//             <h2 className="text-3xl font-semibold mb-1">{user.name}</h2>
//             <p className="text-gray-600 mb-6">{user.email}</p>

//             <button
//               onClick={() =>
//                 logout({ logoutParams: { returnTo: window.location.origin } })
//               }
//               className="w-full bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-lg font-medium shadow-sm transition-transform duration-200 hover:scale-[1.02]"
//             >
//               Logout
//             </button>
//           </div>
//         ) : (
          
//           /* ===========================
//                 LOGGED-OUT VIEW
//           ============================ */
//           <div className="text-center">
//             {/* Robot / Icon */}
//             <div className="w-24 h-24 mx-auto mb-4 animate-bounce">
//               <img
//                 src="https://cdn-icons-png.flaticon.com/512/4712/4712100.png"
//                 alt="robot"
//                 className="w-full h-full"
//               />
//             </div>

//             {/* App Title */}
//             <h1 className="text-4xl font-extrabold mb-2 text-gray-800">
//               Welcome to <span className="text-blue-600">LeadGen AI</span>
//             </h1>

//             {/* Tagline */}
//             <p className="text-gray-600 mb-6 text-lg">
//               Discover the power of AI-driven lead generation.<br />
//               Get started and experience our smart tools!
//             </p>

//             {/* Google Login Button */}
//             <button
//               onClick={() => loginWithRedirect()}
//               className="w-full border border-gray-300 py-2.5 rounded-lg flex justify-center 
//               items-center gap-3 hover:bg-gray-100 transition-all duration-200 
//               hover:scale-[1.02] shadow-sm font-medium"
//             >
             
//               Get Sarted For Free
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Auth;

import React, { useEffect, useRef } from "react";
import axios from "axios";
import { useAuth0 } from "@auth0/auth0-react";

const Auth = () => {
  const { loginWithRedirect, logout, user, isAuthenticated, isLoading, getAccessTokenSilently } =
    useAuth0();

  const hasSavedUser = useRef(false); // 🔥 prevent duplicate DB inserts

  useEffect(() => {
    const saveUser = async () => {
      if (isAuthenticated && user && !hasSavedUser.current) {
        hasSavedUser.current = true;

        try {
          // 🔥 Get Auth0 token to send securely
          const token = await getAccessTokenSilently();

          const res = await axios.post(
            "http://localhost:5000/api/users",
            {
              auth0_id: user.sub,
              name: user.name,
              email: user.email,
              picture: user.picture,
            },
            {
              headers: {
                Authorization: `Bearer ${token}`, // Secure backend route
              },
            }
          );

          console.log("✅ User saved to PostgreSQL:", res.data);
        } catch (err) {
          console.error("❌ Save user error:", err);
        }
      }
    };

    saveUser();
  }, [isAuthenticated, user, getAccessTokenSilently]);

  if (isLoading)
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin h-10 w-10 border-4 border-gray-300 border-t-black rounded-full"></div>
      </div>
    );

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 px-4">
      <div className="bg-white shadow-2xl p-8 rounded-2xl w-full max-w-md transition-all duration-300 hover:shadow-xl">

        {isAuthenticated ? (
          <div className="text-center">
            <img
              src={user.picture}
              alt={user.name}
              className="w-24 h-24 rounded-full mx-auto mb-3 shadow-md"
            />

            <h2 className="text-3xl font-semibold mb-1">{user.name}</h2>
            <p className="text-gray-600 mb-6">{user.email}</p>

            <button
              onClick={() =>
                logout({ logoutParams: { returnTo: window.location.origin } })
              }
              className="w-full bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-lg font-medium shadow-sm transition-transform duration-200 hover:scale-[1.02]"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-4 animate-bounce">
              <img
                src="https://cdn-icons-png.flaticon.com/512/4712/4712100.png"
                alt="robot"
                className="w-full h-full"
              />
            </div>

            <h1 className="text-3xl font-bold mb-2">Welcome</h1>
            <p className="text-gray-600 mb-6">
              Login to continue to your dashboard
            </p>

            <button
              onClick={() => loginWithRedirect()}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium shadow-sm transition-transform duration-200 hover:scale-[1.02]"
            >
              Get Started
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Auth;

