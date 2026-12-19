const dns = require("dns");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const taskRoutes = require("./routes/taskRoute");

dns.setServers([
  "1.1.1.1",
  "8.8.8.8",
]);

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

const allowedOrigins = (process.env.CLIENT_URLS || process.env.CLIENT_URL || "http://localhost:3000")
  .split(",").map((origin) => origin.trim().replace(/\/+$/, "")).filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ""))) return callback(null, true);
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/", (_req, res) => res.status(200).json({
  success: true, message: "Task Manager API is running",
  health: "/api/health", tasks: "/api/tasks",
}));

app.get("/api/health", (_req, res) => res.status(200).json({
  success: true, status: "ok",
  database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
}));

app.use("/api/tasks", taskRoutes);

// Unknown API paths return a descriptive JSON 404.
app.use((req, res) => res.status(404).json({
  success: false, message: `Route not found: ${req.method} ${req.originalUrl}`,
}));

app.use((err, _req, res, _next) => {
  console.error("API error:", err);
  if (err.message?.startsWith("CORS blocked")) {
    return res.status(403).json({ success: false, message: err.message });
  }
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ success: false, message: "Invalid JSON request body." });
  }
  return res.status(err.status || 500).json({
    success: false, message: err.message || "Internal server error",
  });
});

// MongoDB connection is intentionally kept inside server.js.
async function startServer() {
  try {
    if (!MONGO_URI) {
      throw new Error("MONGO_URI is missing. Set it in the project-root .env file or Render Environment settings.");
    }
    await mongoose.connect(MONGO_URI);
    console.log(`MongoDB connected: ${mongoose.connection.host}`);

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`Task Manager API listening on port ${PORT}`);
      console.log("Health endpoint: /api/health");
      console.log("Tasks endpoint: /api/tasks");
    });

    const shutdown = (signal) => {
      console.log(`${signal} received. Closing server...`);
      server.close(async () => {
        try {
          await mongoose.connection.close();
          console.log("HTTP server and MongoDB connection closed.");
          process.exit(0);
        } catch (error) {
          console.error("Shutdown error:", error);
          process.exit(1);
        }
      });
    };
    process.once("SIGINT", () => shutdown("SIGINT"));
    process.once("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Unable to start API:", error.message);
    process.exit(1);
  }
}
startServer();




// const path = require("path");

// // Load environment variables from project root.
// require("dotenv").config({
//   path: path.resolve(__dirname, "../.env"),
// });

// const express = require("express");
// const cors = require("cors");
// const mongoose = require("mongoose");

// const taskRoutes = require("./routes/taskRoute");

// const app = express();

// // Environment configuration
// const PORT = process.env.PORT || 5000;
// const MONGO_URI = process.env.MONGO_URI;

// // Allowed frontend origins
// const allowedOrigins = (
//   process.env.CLIENT_URLS ||
//   process.env.CLIENT_URL ||
//   "http://localhost:3000"
// )
//   .split(",")
//   .map((origin) => origin.trim().replace(/\/$/, ""))
//   .filter(Boolean);

// // CORS configuration
// app.use(
//   cors({
//     origin(origin, callback) {
//       if (
//         !origin ||
//         allowedOrigins.includes(origin.replace(/\/$/, ""))
//       ) {
//         return callback(null, true);
//       }

//       return callback(
//         new Error(`CORS blocked for origin: ${origin}`)
//       );
//     },
//     credentials: true,
//     methods: [
//       "GET",
//       "POST",
//       "PUT",
//       "PATCH",
//       "DELETE",
//       "OPTIONS",
//     ],
//     allowedHeaders: [
//       "Content-Type",
//       "Authorization",
//     ],
//   })
// );

// // Express middleware
// app.use(express.json({ limit: "1mb" }));
// app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// // Root endpoint
// app.get("/", (_req, res) => {
//   res.status(200).json({
//     success: true,
//     message: "Task Manager API is running",
//     health: "/api/health",
//     tasks: "/api/tasks",
//   });
// });

// // Health-check endpoint
// app.get("/api/health", (_req, res) => {
//   res.status(200).json({
//     success: true,
//     status: "ok",
//     database:
//       mongoose.connection.readyState === 1
//         ? "connected"
//         : "disconnected",
//   });
// });

// // Task routes
// app.use("/api/tasks", taskRoutes);

// // Handle unknown routes
// app.use((req, res) => {
//   res.status(404).json({
//     success: false,
//     message: `Route not found: ${req.method} ${req.originalUrl}`,
//   });
// });

// // Central error handler
// app.use((err, _req, res, _next) => {
//   console.error("API Error:", err);

//   if (err.message?.startsWith("CORS blocked")) {
//     return res.status(403).json({
//       success: false,
//       message: err.message,
//     });
//   }

//   if (
//     err instanceof SyntaxError &&
//     err.status === 400 &&
//     "body" in err
//   ) {
//     return res.status(400).json({
//       success: false,
//       message: "Invalid JSON request body.",
//     });
//   }

//   return res.status(err.status || 500).json({
//     success: false,
//     message: err.message || "Internal server error",
//   });
// });

// // ==========================================
// // MongoDB CONNECTION & SERVER INITIALIZATION
// // ==========================================

// const startServer = async () => {
//   try {
//     // Validate MongoDB environment variable
//     if (!MONGO_URI) {
//       throw new Error(
//         "MONGO_URI is missing. Check your root .env file or Render environment settings."
//       );
//     }

//     // Connect to MongoDB Atlas
//     await mongoose.connect(MONGO_URI);

//     console.log("MongoDB connected successfully!");

//     // Start Express server
//     const server = app.listen(PORT, "0.0.0.0", () => {
//       console.log(`Task Manager API running on port ${PORT}`);
//       console.log(`Health endpoint: /api/health`);
//       console.log(`Task endpoint: /api/tasks`);
//     });

//     // Graceful shutdown
//     const shutdown = async (signal) => {
//       console.log(`${signal} received. Shutting down...`);

//       server.close(async () => {
//         await mongoose.connection.close();
//         console.log("Server and MongoDB connection closed.");
//         process.exit(0);
//       });
//     };

//     process.on("SIGTERM", () => shutdown("SIGTERM"));
//     process.on("SIGINT", () => shutdown("SIGINT"));

//   } catch (error) {
//     console.error("Unable to start API:", error.message);
//     process.exit(1);
//   }
// };

// startServer();



// // require("dotenv").config();

// // const express = require("express");
// // const cors = require("cors");
// // const mongoose = require("mongoose");
// // // const connectDB = require("./config/connectDB");
// // const taskRoutes = require("./routes/taskRoute");

// // const app = express();

// // const allowedOrigins = (process.env.CLIENT_URLS || process.env.CLIENT_URL || "")
// //   .split(",")
// //   .map((origin) => origin.trim().replace(/\/$/, ""))
// //   .filter(Boolean);

// // app.use(cors({
// //   origin(origin, callback) {
// //     // Permit server-to-server tools and same-origin requests without an Origin header.
// //     if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
// //       return callback(null, true);
// //     }
// //     return callback(new Error(`CORS blocked for origin: ${origin}`));
// //   },
// //   credentials: true,
// //   methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
// //   allowedHeaders: ["Content-Type", "Authorization"],
// // }));

// // app.use(express.json({ limit: "1mb" }));
// // app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// // app.get("/", (_req, res) => {
// //   res.status(200).json({
// //     success: true,
// //     message: "Task Manager API is running",
// //     health: "/api/health",
// //     tasks: "/api/tasks",
// //   });
// // });

// // app.get("/api/health", (_req, res) => {
// //   res.status(200).json({
// //     success: true,
// //     status: "ok",
// //     database: require("mongoose").connection.readyState === 1 ? "connected" : "disconnected",
// //   });
// // });

// // app.use("/api/tasks", taskRoutes);

// // // Consistent JSON response for unknown routes. This makes incorrect frontend URLs obvious.
// // app.use((req, res) => {
// //   res.status(404).json({
// //     success: false,
// //     message: `Route not found: ${req.method} ${req.originalUrl}`,
// //   });
// // });

// // // Central error handler.
// // app.use((err, _req, res, _next) => {
// //   console.error(err);
// //   if (err.message && err.message.startsWith("CORS blocked")) {
// //     return res.status(403).json({ success: false, message: err.message });
// //   }
// //   if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
// //     return res.status(400).json({ success: false, message: "Invalid JSON request body." });
// //   }
// //   return res.status(err.status || 500).json({
// //     success: false,
// //     message: err.message || "Internal server error",
// //   });
// // });

// // const PORT = process.env.PORT || 5000;

// // mongoose
// // .connect(process.env.MONGO_URI)
// // .then(()=>{
// //    app.listen(PORT, "0.0.0.0", () => {
// //         console.log(`Task Manager API listening on port ${PORT}`);
// //     });
// // })
// // .catch((err)=> console.log("Unable to start API:", err));

// // async function startServer() {
// //   if (!process.env.MONGO_URI) {
// //     console.error("MONGO_URI is missing. Add it to the Render environment variables.");
// //     process.exit(1);
// //   }

// //   try {
// //     await connectDB();
// //     app.listen(PORT, "0.0.0.0", () => {
// //       console.log(`Task Manager API listening on port ${PORT}`);
// //     });
// //   } catch (error) {
// //     console.error("Unable to start API:", error.message);
// //     process.exit(1);
// //   }
// // }

// // if (require.main === module) {
// //   startServer();
// // }

// module.exports = app;
