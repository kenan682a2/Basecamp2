import express from "express";
import AdminController from "../controllers/adminController.js";

export const adminRouter = express.Router();

function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) return next();
  res.redirect('/auth/login');
}

function ensureAdmin(req, res, next) {
  if (req.user && req.user.isAdmin) return next();
  res.status(403).send('Forbidden: Admins only');
}

adminRouter.get('/', ensureAuthenticated, ensureAdmin, AdminController.Index);
adminRouter.post('/users/:id/toggle-admin', ensureAuthenticated, ensureAdmin, AdminController.ToggleAdmin);
adminRouter.post('/projects/:id/delete', ensureAuthenticated, ensureAdmin, AdminController.DeleteProject);
adminRouter.get('/projects/:id/edit', ensureAuthenticated, ensureAdmin, AdminController.EditProject);
adminRouter.post('/projects/:id/edit', ensureAuthenticated, ensureAdmin, AdminController.UpdateProject);

export default adminRouter;
