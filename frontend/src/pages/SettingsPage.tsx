// import { useState, useEffect } from "react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// const API = "http://localhost:5000/api";

// export default function SettingsPage() {
//   const [userEmail, setUserEmail] = useState("");

//   const [smtpHost, setSmtpHost] = useState("");
//   const [smtpPort, setSmtpPort] = useState(587);
//   const [smtpUser, setSmtpUser] = useState("");
//   const [smtpPass, setSmtpPass] = useState("");

//   const [loaded, setLoaded] = useState(false);
//   const [editMode, setEditMode] = useState(true);

//   // 🔥 Get user email (persistent)
//   useEffect(() => {
//     let email = localStorage.getItem("userEmail");

//     if (!email) {
//       email = prompt("Enter your email") || "";
//       localStorage.setItem("userEmail", email);
//     }

//     setUserEmail(email);
//   }, []);

//   // 🔥 Load SMTP
//   useEffect(() => {
//     if (!userEmail) return;

//     const load = async () => {
//       const res = await fetch(`${API}/email-settings/${userEmail}`);
//       if (!res.ok) return;

//       const data = await res.json();

//       if (data.exists) {
//         const s = data.data;

//         setSmtpHost(s.smtp_host);
//         setSmtpPort(s.smtp_port);
//         setSmtpUser(s.smtp_user);
//         setSmtpPass(s.smtp_pass);

//         setLoaded(true);
//         setEditMode(false);
//       }
//     };

//     load();
//   }, [userEmail]);

//   // 🔥 Save SMTP
//   const saveSMTP = async () => {
//     await fetch(`${API}/email-settings`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         user_email: userEmail,
//         smtp_host: smtpHost,
//         smtp_port: smtpPort,
//         smtp_user: smtpUser,
//         smtp_pass: smtpPass,
//       }),
//     });

//     setLoaded(true);
//     setEditMode(false);
//     alert("✅ SMTP Saved");
//   };

//   return (
//     <div className="p-6 max-w-3xl mx-auto">
//       <Card>
//         <CardHeader>
//           <CardTitle>SMTP Settings</CardTitle>
//         </CardHeader>

//         <CardContent className="space-y-4">
//           <Input value={userEmail} disabled />

//           <Input
//             placeholder="SMTP Host"
//             value={smtpHost}
//             disabled={!editMode}
//             onChange={(e) => setSmtpHost(e.target.value)}
//           />

//           <Input
//             type="number"
//             placeholder="Port"
//             value={smtpPort}
//             disabled={!editMode}
//             onChange={(e) => setSmtpPort(Number(e.target.value))}
//           />

//           <Input
//             placeholder="SMTP User"
//             value={smtpUser}
//             disabled={!editMode}
//             onChange={(e) => setSmtpUser(e.target.value)}
//           />

//           <Input
//             type="password"
//             placeholder="App Password"
//             value={smtpPass}
//             disabled={!editMode}
//             onChange={(e) => setSmtpPass(e.target.value)}
//           />

//           <div className="flex gap-2">
//             <Button onClick={saveSMTP}>
//               {loaded ? "Update SMTP" : "Save SMTP"}
//             </Button>

//             {loaded && (
//               <Button
//                 variant="outline"
//                 onClick={() => setEditMode(!editMode)}
//               >
//                 {editMode ? "Cancel" : "Edit"}
//               </Button>
//             )}
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// }



import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const API = "http://localhost:5000/api";

export default function SettingsPage() {
  const { user, isAuthenticated, isLoading } = useAuth0();

  const [userEmail, setUserEmail] = useState("");

  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState(587);
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");

  const [loaded, setLoaded] = useState(false);
  const [editMode, setEditMode] = useState(true);

  // ✅ GET AUTH0 USER EMAIL
  useEffect(() => {
    if (!isAuthenticated || !user?.email) return;

    setUserEmail(user.email);
  }, [user, isAuthenticated]);

  // ✅ LOAD SMTP SETTINGS FROM DB
  useEffect(() => {
    if (!userEmail) return;

    const loadSMTP = async () => {
      try {
        const res = await fetch(`${API}/email-settings/${userEmail}`);
        if (!res.ok) return;

        const data = await res.json();

        if (data.exists) {
          const s = data.data;

          setSmtpHost(s.smtp_host || "");
          setSmtpPort(s.smtp_port || 587);
          setSmtpUser(s.smtp_user || "");
          setSmtpPass(s.smtp_pass || "");

          setLoaded(true);
          setEditMode(false);
        } else {
          setLoaded(false);
          setEditMode(true);
        }
      } catch (err) {
        console.error("Load SMTP error:", err);
      }
    };

    loadSMTP();
  }, [userEmail]);

  // ✅ SAVE SMTP SETTINGS
  const saveSMTP = async () => {
    if (!smtpHost || !smtpUser || !smtpPass) {
      alert("Fill all fields");
      return;
    }

    try {
      const res = await fetch(`${API}/email-settings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_email: userEmail,
          smtp_host: smtpHost,
          smtp_port: smtpPort,
          smtp_user: smtpUser,
          smtp_pass: smtpPass,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Failed to save SMTP");
        return;
      }

      setLoaded(true);
      setEditMode(false);

      alert("✅ SMTP Saved Successfully");
    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  };

  // ⏳ LOADING STATE
  if (isLoading) {
    return <div className="p-6">Loading user...</div>;
  }

  if (!isAuthenticated) {
    return <div className="p-6">Please login first</div>;
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>SMTP Settings</CardTitle>
          <p className="text-sm text-gray-500">
            Logged in as: {userEmail}
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <Input value={userEmail} disabled />

          <Input
            placeholder="SMTP Host (smtp.gmail.com)"
            value={smtpHost}
            disabled={!editMode}
            onChange={(e) => setSmtpHost(e.target.value)}
          />

          <Input
            type="number"
            placeholder="Port (587)"
            value={smtpPort}
            disabled={!editMode}
            onChange={(e) => setSmtpPort(Number(e.target.value))}
          />

          <Input
            placeholder="SMTP User"
            value={smtpUser}
            disabled={!editMode}
            onChange={(e) => setSmtpUser(e.target.value)}
          />

          <Input
            type="password"
            placeholder="App Password"
            value={smtpPass}
            disabled={!editMode}
            onChange={(e) => setSmtpPass(e.target.value)}
          />

          <div className="flex gap-2">
            <Button onClick={saveSMTP}>
              {loaded ? "Update SMTP" : "Save SMTP"}
            </Button>

            {loaded && (
              <Button
                variant="outline"
                onClick={() => setEditMode(!editMode)}
              >
                {editMode ? "Cancel" : "Edit"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}