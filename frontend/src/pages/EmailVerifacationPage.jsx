import { useAuth0 } from "@auth0/auth0-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const EmailVerificationPage = () => {
  const { user, logout, getAccessTokenSilently } = useAuth0();
  const navigate = useNavigate();

  // Auto-refresh every 5 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        // This silently refreshes the user's token and profile
        await getAccessTokenSilently({ detailedResponse: false });

        // After refresh → check email verification again
        if (user?.email_verified) {
          navigate("/dashboard");
        }
      } catch (err) {
        console.error("Token refresh error:", err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [user, navigate, getAccessTokenSilently]);

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 max-w-md w-full text-center">
        <h1 className="text-3xl font-bold mb-4 text-blue-600">
          Verify Your Email
        </h1>

        <p className="text-gray-700 mb-2">
          A verification link has been sent to:
        </p>

        <p className="font-semibold text-lg mb-6">{user?.email}</p>

        <p className="text-gray-600 mb-6">
          Please check your inbox. This page will automatically continue
          once your email is verified.
        </p>

        <div className="animate-pulse text-blue-600 font-medium mb-6">
          Checking verification status...
        </div>

        <button
          onClick={() =>
            logout({ logoutParams: { returnTo: window.location.origin } })
          }
          className="w-full py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default EmailVerificationPage;
