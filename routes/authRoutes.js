import express from "express";
import AuthController from "../controllers/authController.js";

export const authRouter = express.Router();

authRouter.get("/login", AuthController.Login);
authRouter.post("/login", AuthController.LoginPost);
authRouter.get("/signup", AuthController.Register);
authRouter.post("/signup", AuthController.RegisterPost);
authRouter.get("/logout", AuthController.Logout);
