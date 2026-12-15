



// // advanced version

// import React, { useState } from "react";
// import { Input } from "@/components/ui/input";
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import {
//   CheckCircle,
//   XCircle,
//   AlertTriangle,
//   Upload,
// } from "lucide-react";

// const API = "http://localhost:5000/api";

// type StatusType = {
//   email: string;
//   status: "valid" | "invalid" | "disposable" | "no_mx" | "risky";
// };

// export default function EmailValidator() {
//   const [email, setEmail] = useState("");
//   const [status, setStatus] = useState<StatusType | null>(null);

//   const [csvEmails, setCsvEmails] = useState<string[]>([]);
//   const [results, setResults] = useState<StatusType[]>([]);

//   const [loadingSingle, setLoadingSingle] = useState(false);
//   const [loadingBulk, setLoadingBulk] = useState(false);

//   // ---------- SINGLE ----------
//   const validateSingle = async () => {
//     if (!email) return;

//     setLoadingSingle(true);
//     setStatus(null);

//     try {
//       const res = await fetch(`${API}/validate-email`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ email }),
//       });

//       const data = await res.json();
//       setStatus(data);
//     } catch {
//       setStatus({ email, status: "invalid" });
//     }

//     setLoadingSingle(false);
//   };

//   // ---------- CSV ----------
//   const handleCSV = async (e: any) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     const text = await file.text();

//     const emails = text
//       .split(/\r?\n|,/)
//       .map((e: string) => e.trim())
//       .filter((e: string) => e && e.includes("@"));

//     setCsvEmails(emails);
//     setResults([]);
//   };

//   // ---------- BULK ----------
//   const validateBulk = async () => {
//     if (!csvEmails.length) return;

//     setLoadingBulk(true);

//     try {
//       const res = await fetch(`${API}/validate-bulk`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ emails: csvEmails }),
//       });

//       const data = await res.json();
//       setResults(data.results);
//     } catch {
//       console.log("Bulk error");
//     }

//     setLoadingBulk(false);
//   };

//   // ---------- STATUS UI ----------
//   const getStatusIcon = (status: string) => {
//     if (status === "valid") return <CheckCircle className="text-green-600" />;
//     if (status === "invalid") return <XCircle className="text-red-600" />;
//     return <AlertTriangle className="text-yellow-600" />;
//   };

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case "valid":
//         return "text-green-600";
//       case "disposable":
//         return "text-yellow-600";
//       case "no_mx":
//         return "text-orange-600";
//       case "risky":
//         return "text-purple-600";
//       default:
//         return "text-red-600";
//     }
//   };

//   // ---------- STATS ----------
//   const stats = {
//     total: results.length,
//     valid: results.filter((r) => r.status === "valid").length,
//     invalid: results.filter((r) => r.status === "invalid").length,
//     disposable: results.filter((r) => r.status === "disposable").length,
//     no_mx: results.filter((r) => r.status === "no_mx").length,
//     risky: results.filter((r) => r.status === "risky").length,
//   };

//   return (
//     <div className="p-6 space-y-8">

//       {/* ===== SINGLE VALIDATOR ===== */}
//       <Card>
//         <CardHeader>
//           <CardTitle>Single Email Validator</CardTitle>
//         </CardHeader>

//         <CardContent className="space-y-4">
//           <Input
//             placeholder="Enter email"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//           />

//           <Button onClick={validateSingle} disabled={loadingSingle}>
//             {loadingSingle ? "Checking..." : "Validate"}
//           </Button>

//           {status && (
//             <div className="flex items-center gap-2">
//               {getStatusIcon(status.status)}
//               <span className={`font-medium ${getStatusColor(status.status)}`}>
//                 {status.status.replace("_", " ")}
//               </span>
//             </div>
//           )}
//         </CardContent>
//       </Card>

//       {/* ===== BULK ===== */}
//       <Card>
//         <CardHeader>
//           <CardTitle>Bulk Email Validator</CardTitle>
//         </CardHeader>

//         <CardContent className="space-y-4">
//           <Input type="file" accept=".csv" onChange={handleCSV} />

//           <Button
//             onClick={validateBulk}
//             disabled={!csvEmails.length || loadingBulk}
//           >
//             {loadingBulk ? "Validating..." : "Validate CSV"}
//           </Button>

//           {/* ===== STATS ===== */}
//           {results.length > 0 && (
//             <div className="grid grid-cols-3 gap-4 text-sm">
//               <div>Total: {stats.total}</div>
//               <div className="text-green-600">Valid: {stats.valid}</div>
//               <div className="text-red-600">Invalid: {stats.invalid}</div>
//               <div className="text-yellow-600">Disposable: {stats.disposable}</div>
//               <div className="text-orange-600">No MX: {stats.no_mx}</div>
//               <div className="text-purple-600">Risky: {stats.risky}</div>
//             </div>
//           )}

//           {/* ===== RESULTS ===== */}
//           <div className="max-h-64 overflow-auto text-sm space-y-1">
//             {results.map((item, i) => (
//               <div
//                 key={i}
//                 className="flex justify-between border-b pb-1"
//               >
//                 <span>{item.email}</span>
//                 <span className={getStatusColor(item.status)}>
//                   {item.status}
//                 </span>
//               </div>
//             ))}
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// }





import React, { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
} from "lucide-react";

const API = "http://localhost:5000/api";

type StatusType = {
  email: string;
  status: "valid" | "invalid" | "disposable" | "no_mx" | "risky";
};

export default function EmailValidator() {
  const { user, isAuthenticated, isLoading } = useAuth0();

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<StatusType | null>(null);

  const [csvEmails, setCsvEmails] = useState<string[]>([]);
  const [results, setResults] = useState<StatusType[]>([]);

  const [loadingSingle, setLoadingSingle] = useState(false);
  const [loadingBulk, setLoadingBulk] = useState(false);

  const userEmail = user?.email || "";

  // ---------- SINGLE ----------
  const validateSingle = async () => {
    if (!email || !userEmail) return;

    setLoadingSingle(true);
    setStatus(null);

    try {
      const res = await fetch(`${API}/validate-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          user_email: userEmail, // 🔥 TRACK USER
        }),
      });

      const data = await res.json();
      setStatus(data);
    } catch {
      setStatus({ email, status: "invalid" });
    }

    setLoadingSingle(false);
  };

  // ---------- CSV ----------
  const handleCSV = async (e: any) => {
    const file = e.target.files[0];
    if (!file) return;

    const text = await file.text();

    const emails = text
      .split(/\r?\n|,/)
      .map((e: string) => e.trim())
      .filter((e: string) => e && e.includes("@"));

    setCsvEmails(emails);
    setResults([]);
  };

  // ---------- BULK ----------
  const validateBulk = async () => {
    if (!csvEmails.length || !userEmail) return;

    setLoadingBulk(true);

    try {
      const res = await fetch(`${API}/validate-bulk`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emails: csvEmails,
          user_email: userEmail, // 🔥 TRACK USER
        }),
      });

      const data = await res.json();
      setResults(data.results);
    } catch {
      console.log("Bulk error");
    }

    setLoadingBulk(false);
  };

  // ---------- STATUS UI ----------
  const getStatusIcon = (status: string) => {
    if (status === "valid") return <CheckCircle className="text-green-600" />;
    if (status === "invalid") return <XCircle className="text-red-600" />;
    return <AlertTriangle className="text-yellow-600" />;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "valid":
        return "text-green-600";
      case "disposable":
        return "text-yellow-600";
      case "no_mx":
        return "text-orange-600";
      case "risky":
        return "text-purple-600";
      default:
        return "text-red-600";
    }
  };

  // ---------- STATS ----------
  const stats = {
    total: results.length,
    valid: results.filter((r) => r.status === "valid").length,
    invalid: results.filter((r) => r.status === "invalid").length,
    disposable: results.filter((r) => r.status === "disposable").length,
    no_mx: results.filter((r) => r.status === "no_mx").length,
    risky: results.filter((r) => r.status === "risky").length,
  };

  // ---------- AUTH STATES ----------
  if (isLoading) return <div className="p-6">Loading...</div>;
  if (!isAuthenticated) return <div className="p-6">Please login</div>;

  return (
    <div className="p-6 space-y-8">

      {/* USER INFO */}
      <p className="text-sm text-gray-500">
        Logged in as: {userEmail}
      </p>

      {/* ===== SINGLE VALIDATOR ===== */}
      <Card>
        <CardHeader>
          <CardTitle>Single Email Validator</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <Input
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Button onClick={validateSingle} disabled={loadingSingle}>
            {loadingSingle ? "Checking..." : "Validate"}
          </Button>

          {status && (
            <div className="flex items-center gap-2">
              {getStatusIcon(status.status)}
              <span className={`font-medium ${getStatusColor(status.status)}`}>
                {status.status.replace("_", " ")}
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ===== BULK ===== */}
      <Card>
        <CardHeader>
          <CardTitle>Bulk Email Validator</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <Input type="file" accept=".csv" onChange={handleCSV} />

          <Button
            onClick={validateBulk}
            disabled={!csvEmails.length || loadingBulk}
          >
            {loadingBulk ? "Validating..." : "Validate CSV"}
          </Button>

          {/* STATS */}
          {results.length > 0 && (
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>Total: {stats.total}</div>
              <div className="text-green-600">Valid: {stats.valid}</div>
              <div className="text-red-600">Invalid: {stats.invalid}</div>
              <div className="text-yellow-600">Disposable: {stats.disposable}</div>
              <div className="text-orange-600">No MX: {stats.no_mx}</div>
              <div className="text-purple-600">Risky: {stats.risky}</div>
            </div>
          )}

          {/* RESULTS */}
          <div className="max-h-64 overflow-auto text-sm space-y-1">
            {results.map((item, i) => (
              <div key={i} className="flex justify-between border-b pb-1">
                <span>{item.email}</span>
                <span className={getStatusColor(item.status)}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
