import { UserModel } from "../models/User.js";
import { ProjectModel } from "../models/Project.js";

const AdminController = {
  async Index(req, res) {
    try {
      const users = await UserModel.findAll({ 
        attributes: ["id", "name", "email", "isAdmin"],
        raw: true 
      });
      
      const projects = await ProjectModel.findAll({ 
        attributes: ["id", "title", "ownerEmail", "createdAt"],
        raw: true 
      });
      
      console.log('Users data (raw):', users);
      console.log('Projects data (raw):', projects);
      
      res.render("pages/admin/index", { 
        pageTitle: "Admin Dashboard", 
        pageCSS: "/css/admin.css", 
        users: users || [],
        projects: projects || [],
        showNavbar: true, 
        user: req.user || null, 
        error: null, 
        success: null,
        isAdminPage: true
      });
    } catch (e) {
      console.error("Admin Index error", e);
      res.render("pages/admin/index", { pageTitle: "Admin", pageCSS: "/css/admin.css", users: [], projects: [], showNavbar: true, user: req.user, error: 'Could not load admin data', success: null });
    }
  },

  async ToggleAdmin(req, res) {
    try {
      const id = req.params.id;
      const user = await UserModel.findByPk(id);
      if (!user) return res.status(404).send("User not found");
      if (req.user && req.user.id === user.id) {
        return res.redirect('/admin');
      }
      user.isAdmin = !user.isAdmin;
      await user.save();
      res.redirect('/admin');
    } catch (e) {
      console.error("ToggleAdmin error", e);
      res.status(500).send("Server error");
    }
  },

  async DeleteProject(req, res) {
    try {
      const id = req.params.id;
      const project = await ProjectModel.findByPk(id);
      if (!project) return res.status(404).send("Project not found");
      await project.destroy();
      res.redirect('/admin');
    } catch (e) {
      console.error("DeleteProject error", e);
      res.status(500).send("Server error");
    }
  },

  async EditProject(req, res) {
    try {
      const id = req.params.id;
      const project = await ProjectModel.findByPk(id);
      if (!project) return res.status(404).send("Project not found");

      res.render("pages/projects/editProject", {
        showNavbar: true,
        pageCSS: "/css/editProject.css",
        project,
        formAction: `/admin/projects/${id}/edit`,
        deleteAction: `/admin/projects/${id}/delete`,
      });
    } catch (e) {
      console.error("Admin EditProject error", e);
      res.status(500).send("Server error");
    }
  },

  async UpdateProject(req, res) {
    try {
      const id = req.params.id;
      const { title, description } = req.body;
      const project = await ProjectModel.findByPk(id);
      if (!project) return res.status(404).send("Project not found");
      await project.update({ title, description });
      res.redirect('/admin?tab=projects');
    } catch (e) {
      console.error("Admin UpdateProject error", e);
      res.status(500).send("Server error");
    }
  }
};

export default AdminController;
