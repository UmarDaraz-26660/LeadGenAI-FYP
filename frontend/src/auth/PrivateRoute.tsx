// import { useAuth0 } from "@auth0/auth0-react";
// import { Navigate } from "react-router-dom";

// const PrivateRoute = ({ children }) => {
//   const { isAuthenticated, isLoading } = useAuth0();

//   if (isLoading)
//     return (
//       <div className="flex justify-center items-center h-screen">
//         <p>Loading...</p>
//       </div>
//     );

//   return isAuthenticated ? children : <Navigate to="/auth" replace />;
// };

// export default PrivateRoute;


import { useAuth0 } from "@auth0/auth0-react";
import { Navigate } from "react-router-dom";

const PrivateRoute = ({ children }) => {
  const { user, isAuthenticated, isLoading } = useAuth0();

  if (isLoading)
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Loading...</p>
      </div>
    );

  // If not logged in → send to login page
  if (!isAuthenticated) return <Navigate to="/auth" replace />;

  // If logged in but email not verified → block dashboard
  if (!user?.email_verified) {
    return (
      <div className="flex flex-col justify-center items-center h-screen px-4 text-center">
        <h1 className="text-2xl font-bold mb-2">Email Verification Required</h1>
        <p className="text-gray-600 max-w-md">
          Please verify your email address to access your account.
          Check your inbox and click the verification link we sent you.
        </p>
      </div>
    );
  }

  // Email verified → allow access
  return children;
};

export default PrivateRoute;
