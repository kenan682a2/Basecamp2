import express from "express";
import HomeControlller from "../controllers/homeController.js";

export const homeRouter = express.Router();

homeRouter.get("/", HomeControlller.Home);
