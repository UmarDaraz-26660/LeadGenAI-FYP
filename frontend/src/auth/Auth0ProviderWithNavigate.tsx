// src/auth/Auth0ProviderWithNavigate.tsx
import { Auth0Provider } from "@auth0/auth0-react";
import { useNavigate } from "react-router-dom";

export const Auth0ProviderWithNavigate = ({ children }) => {
  const navigate = useNavigate();

  const domain = import.meta.env.VITE_AUTH0_DOMAIN;
  const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
  const redirectUri = import.meta.env.VITE_AUTH0_REDIRECT_URI;

  const onRedirectCallback = (appState?: any) => {
    navigate(appState?.returnTo || "/dashboard");
  };

  return (
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        redirect_uri: redirectUri,
      }}
      onRedirectCallback={onRedirectCallback}
    >
      {children}
    </Auth0Provider>
  );
};


// import API from "../lib/api";
// import { useAuth0, User } from "@auth0/auth0-react";

// export const Auth0ProviderWithNavigate = ({ children }) => {
//   const { user, getAccessTokenSilently, isAuthenticated } = useAuth0();

//   useEffect(() => {
//     const saveUserToDB = async () => {
//       if (!isAuthenticated || !user) return;

//       const token = await getAccessTokenSilently({
//         authorizationParams: {
//           audience: import.meta.env.VITE_AUTH0_AUDIENCE
//         }
//       });

//       await API.post(
//         "/api/users/save",
//         {
//           sub: user.sub,
//           email: user.email,
//           name: user.name,
//           picture: user.picture,
//         },
//         {
//           headers: { Authorization: `Bearer ${token}` }
//         }
//       );
//     };
    

//     saveUserToDB();
//   }, [isAuthenticated, user]);

//   return children;
// };
// function useEffect(arg0: () => void, arg1: (boolean | User)[]) {
//   throw new Error("Function not implemented.");
// }

