import express from "express";
import expressLayouts from "express-ejs-layouts";
import { fileURLToPath } from "url";
import { dirname } from "path";
import path from "path";
import fs from "fs";
import DB from "./config/db.js";
import { homeRouter } from "./routes/homeRoutes.js";
import { authRouter } from "./routes/authRoutes.js";
import { projectRouter } from "./routes/projectRoutes.js";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcryptjs";
import { UserModel } from "./models/User.js";
import "./models/Project.js";
import "./models/ProjectMember.js";
import "./models/Attachment.js";
import "./models/Thread.js";
import "./models/Message.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(expressLayouts);
app.set("layout", "layout");
app.use(express.static(path.join(__dirname, "public")));

const uploadsDir = path.join(__dirname, "public", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: 'your-secret-key',
    resave: false,
    saveUninitialized: false
}));
app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
  res.locals.user = req.user;
  next();
});

passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
    try {
        const user = await UserModel.findOne({ where: { email } });
        if (!user) {
            return done(null, false, { message: 'Incorrect email.' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return done(null, false, { message: 'Incorrect password.' });
        }
        return done(null, user);
    } catch (err) {
        return done(err);
    }
}));

passport.serializeUser((user, done) => {
    done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await UserModel.findByPk(id);
        done(null, user);
    } catch (err) {
        done(err);
    }
});

app.use("/", homeRouter);
app.use("/auth", authRouter);
app.use("/projects", projectRouter);
import adminRouter from "./routes/adminRoutes.js";
app.use("/admin", adminRouter);

DB.sync({ alter: false })
  .then(async () => {
    try {
      const { ProjectModel } = await import("./models/Project.js");
      const [project, created] = await ProjectModel.findOrCreate({
        where: { title: "Sample Project" },
        defaults: { description: "This is a sample project.", ownerEmail: "sample@example.com" },
      });
      if (created) console.log("Created sample project for testing");
    } catch (e) {
      console.warn("Could not create sample project:", e);
    }

    try {
      const adminEmail = 'sample@example.com';
      let admin = await UserModel.findOne({ where: { email: adminEmail } });
      if (!admin) {
        const bcrypt = await import('bcryptjs');
        const hash = await bcrypt.hash('password123', 10);
        admin = await UserModel.create({ name: 'Sample Admin', email: adminEmail, password: hash, isAdmin: true });
        console.log(`Created admin user ${adminEmail} with password 'password123'`);
      } else if (!admin.isAdmin) {
        admin.isAdmin = true;
        await admin.save();
        console.log(`Marked ${adminEmail} as admin`);
      }
    } catch (e) {
      console.warn('Could not ensure admin user:', e);
    }
    const gracefulShutdown = () => {
      console.log("Shutting down server...");
      if (server) {
        server.close(() => process.exit(0));
        setTimeout(() => {
          console.error("Force exiting.");
          process.exit(1);
        }, 5000).unref();
      } else {
        process.exit(0);
      }
    };

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server is running on http://localhost:${PORT}`);
      console.log(`Admin access: http://localhost:${PORT}/admin`);
      console.log('Sample credentials:');
      console.log('Email: sample@example.com');
      console.log('Password: password123');
    });

    process.on("SIGINT", gracefulShutdown);
    process.on("SIGTERM", gracefulShutdown);

    process.on("unhandledRejection", (reason) => {
      console.error("Unhandled Rejection:", reason);
    });

    process.on("uncaughtException", (err) => {
      console.error("Uncaught Exception:", err);
      process.exit(1);
    });
  })
  .catch((err) => {
    console.error("Failed to start DB or server:", err);
    process.exit(1);
  });
