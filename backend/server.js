


import express from "express";
import cors from "cors";
import axios from "axios"; // ✅ FIX 1
import scrapeRoutes from "./routes/Scrape.js";
import hashtagRoutes from "./routes/hashtagRoutes.js";
import leadsRoutes from "./routes/leads.js";
import validatorRoutes from "./routes/validatorRoutes.js";

import emailSettings from "./routes/emailSettings.js";

import sequenceRoutes from "./routes/sequenceRoutes.js";
import dashboardRoute from "./routes/dashboardRoute.js";
import exportRoutes from "./routes/exportRoute.js";
import paymentRoute from "./routes/paymentRoute.js";
import webhookRoute from "./routes/webhookRoute.js";






// import settingsRoutes from "./routes/settings.js";



import dotenv from "dotenv";
dotenv.config();




const app = express();

// app.use(cors());


// ⚠️ webhook must be BEFORE express.json()
app.use("/api/webhook", webhookRoute);

app.use(
  cors({
    origin: "http://localhost:8080",
    credentials: true,
  })
);
app.use(express.json());

// ✅ FIX 2: scrapped route
app.use("/", scrapeRoutes); // so /scrape works

// hashtags route
app.use("/api/hashtags", hashtagRoutes);


// sequence api 

app.use("/api", emailSettings);

app.use("/api", sequenceRoutes);



// app.use("/api", settingsRoutes);


// health check
app.get("/ping", (req, res) => {
  res.json({ ok: true });
});


// leads table route 

app.use(leadsRoutes);



app.use("/api", dashboardRoute);

app.use("/api", validatorRoutes);

app.use("/api", exportRoutes);

app.use("/api/payment", paymentRoute);














app.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});

