import { ProjectModel } from "../models/Project.js";
import { UserModel } from "../models/User.js";
import ProjectMemberModel from "../models/ProjectMember.js";
import { AttachmentModel } from "../models/Attachment.js";
import { ThreadModel } from "../models/Thread.js";

export default class ProjectController {
  static async isProjectOwnerOrAdmin(user, projectId) {
    if (!user) return false;
    const project = await ProjectModel.findByPk(projectId);
    if (!project) return false;

    if (project.ownerEmail === user.email) return true;

    const adminMember = await ProjectMemberModel.findOne({
      where: { projectId, userId: user.id, role: "admin" },
    });
    return !!adminMember;
  }

  static async AllProjects(req, res) {
    const userEmail = req.user ? req.user.email : "";

    const ownedProjects = await ProjectModel.findAll({
      where: { ownerEmail: userEmail },
      order: [["id", "DESC"]],
    });

    const sharedProjects = req.user ? await req.user.getSharedProjects({ order: [["id", "DESC"]] }) : [];

    const merged = [...ownedProjects];
    const ownedIds = new Set(ownedProjects.map((p) => p.id));
    sharedProjects.forEach((p) => {
      if (!ownedIds.has(p.id)) merged.push(p);
    });

    const projects = merged;
    res.render("pages/projects/project", {
      showNavbar: true,
      pageCSS: "/css/project.css",
      projects,
      ownedProjects,
      sharedProjects,
    });
  }

  static AddProject(req, res) {
    res.render("pages/projects/addProject", {
      showNavbar: true,
      pageCSS: "/css/addProject.css",
    });
  }

  static async AddProjectPost(req, res) {
    try {
      const { title, description } = req.body;
      const ownerEmail = req.user ? req.user.email : "";
      await ProjectModel.create({ title, description, ownerEmail });
      res.redirect("/projects");
    } catch (err) {
      res.render("pages/projects/addProject", {
        showNavbar: true,
        pageCSS: "/css/addProject.css",
        error: "Error creating project",
      });
    }
  }

  static EditProject(req, res) {
    res.render("pages/projects/editProject", {
      showNavbar: true,
      pageCSS: "/css/editProject.css",
    });
  }

  static async ViewProject(req, res) {
    const id = req.params.id;
    const project = await ProjectModel.findByPk(id);
    if (!project) return res.status(404).send("Project not found");

    const isAdmin = req.user && req.user.isAdmin;
    const isOwner = req.user && project.ownerEmail === req.user.email;
    const isMember = req.user ? await project.hasMember(req.user.id) : false;

    const isProjectAdmin = !!(req.user && (await ProjectMemberModel.findOne({ where: { projectId: id, userId: req.user.id, role: "admin" } })));

    if (!isAdmin && !isOwner && !isMember) {
      return res.status(403).send("Forbidden");
    }

    const members = await project.getMembers({
      attributes: ["id", "name", "email"],
      joinTableAttributes: [],
      order: [["email", "ASC"]],
    });

    const success = req.query && req.query.success === "member_added" ? "Member added" : null;
    const error = req.query && req.query.error === "user_not_found" ? "User not found" : null;

    const attachments = await AttachmentModel.findAll({
      where: { projectId: id },
      order: [["id", "DESC"]],
    });

    const threads = await ThreadModel.findAll({
      where: { projectId: id },
      order: [["id", "DESC"]],
    });

    console.log(`Rendering projected.ejs for project id=${id}`);
    res.render("pages/projects/projected", {
      layout: "layout",
      showNavbar: true,
      pageCSS: "/css/projected.css",
      project,
      members,
      isOwner: !!isOwner,
      canCreateThread: !!(isAdmin || isOwner || isProjectAdmin),
      isProjectAdmin: !!isProjectAdmin,
      currentUserId: req.user ? req.user.id : null,
      attachments,
      threads,
      success,
      error,
    });
  }

  static async AddMember(req, res) {
    const id = req.params.id;
    const { email, role } = req.body;

    const project = await ProjectModel.findByPk(id);
    if (!project) return res.status(404).send("Project not found");

    const isOwnerOrAdmin = await ProjectController.isProjectOwnerOrAdmin(req.user, id);
    if (!isOwnerOrAdmin) return res.status(403).send("Forbidden");

    const memberEmail = (email || "").trim().toLowerCase();
    if (!memberEmail) return res.redirect(`/projects/${id}/edit?error=user_not_found`);

    const user = await UserModel.findOne({ where: { email: memberEmail } });
    if (!user) return res.redirect(`/projects/${id}/edit?error=user_not_found`);

    if (user.email === project.ownerEmail || (req.user && user.id === req.user.id)) {
      return res.redirect(`/projects/${id}/edit?error=cannot_add_self`);
    }

    try {
      const [member, created] = await ProjectMemberModel.findOrCreate({
        where: { projectId: id, userId: user.id },
        defaults: { role: role || "member" },
      });

      if (!created && role && member.role !== role) {
        await ProjectMemberModel.update(
          { role },
          { where: { projectId: id, userId: user.id } }
        );
      }

      return res.redirect(`/projects/${id}/edit?success=member_added`);
    } catch (err) {
      console.error(err);
      return res.redirect(`/projects/${id}/edit?error=member_error`);
    }
  }

  static async RemoveMember(req, res) {
    const id = req.params.id;
    const { userId, email } = req.body;

    const project = await ProjectModel.findByPk(id);
    if (!project) return res.status(404).send("Project not found");

    const isOwnerOrAdmin = await ProjectController.isProjectOwnerOrAdmin(req.user, id);
    if (!isOwnerOrAdmin) return res.status(403).send("Forbidden");

    let targetUserId = userId;
    if (!targetUserId && email) {
      const u = await UserModel.findOne({ where: { email } });
      if (u) targetUserId = u.id;
    }

    if (!targetUserId) return res.redirect(`/projects/${id}?error=user_not_found`);

    try {
      await ProjectMemberModel.destroy({ where: { projectId: id, userId: targetUserId } });
      return res.redirect(`/projects/${id}?success=member_removed`);
    } catch (err) {
      console.error(err);
      return res.redirect(`/projects/${id}?error=member_error`);
    }
  }

  static async GetMembers(req, res) {
    const id = req.params.id;
    const project = await ProjectModel.findByPk(id);
    if (!project) return res.status(404).send("Project not found");

    const isAdmin = req.user && req.user.isAdmin;
    const isOwner = req.user && project.ownerEmail === req.user.email;
    if (!isAdmin && !isOwner) return res.status(403).send("Forbidden");

    const members = await project.getMembers({
      attributes: ["id", "name", "email"],
      joinTableAttributes: ["role"],
      order: [["email", "ASC"]],
    });

    const mapped = members.map((m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      role: m.ProjectMember ? m.ProjectMember.role : undefined,
    }));

    return res.json(mapped);
  }

  static async EditProjectById(req, res) {
    const id = req.params.id;
    const project = await ProjectModel.findByPk(id);
    if (!project) return res.status(404).send("Project not found");

    const isOwnerOrAdmin = await ProjectController.isProjectOwnerOrAdmin(req.user, id);
    if (!isOwnerOrAdmin) return res.status(403).send("Forbidden");

    const success = req.query && req.query.success;
    const error = req.query && req.query.error;

    const members = await project.getMembers({
      attributes: ["id", "name", "email"],
      joinTableAttributes: ["role"],
      order: [["email", "ASC"]],
    });

    res.render("pages/projects/editProject", {
      showNavbar: true,
      pageCSS: "/css/editProject.css",
      project,
      members,
      success,
      error,
    });
  }

  static async UpdateProject(req, res) {
    const id = req.params.id;
    const { title, description } = req.body;
    const project = await ProjectModel.findByPk(id);
    if (!project) return res.status(404).send("Project not found");

    const isOwnerOrAdmin = await ProjectController.isProjectOwnerOrAdmin(req.user, id);
    if (!isOwnerOrAdmin) return res.status(403).send("Forbidden");

    await project.update({ title, description });
    const { email, role } = req.body;
    if (email && email.trim()) {
      const memberEmail = email.trim().toLowerCase();
      const user = await UserModel.findOne({ where: { email: memberEmail } });
      if (!user) {
        return res.redirect(`/projects/${id}/edit?error=user_not_found`);
      }

      try {
        const [member, created] = await ProjectMemberModel.findOrCreate({
          where: { projectId: id, userId: user.id },
          defaults: { role: role || "member" },
        });

        if (!created && role && member.role !== role) {
          await ProjectMemberModel.update(
            { role },
            { where: { projectId: id, userId: user.id } }
          );
        }

        return res.redirect(`/projects/${id}/edit?success=member_added`);
      } catch (err) {
        console.error(err);
        return res.redirect(`/projects/${id}/edit?error=member_error`);
      }
    }

    res.redirect(`/projects/${id}`);
  }

  static async DeleteProject(req, res) {
    const id = req.params.id;
    const project = await ProjectModel.findByPk(id);
    if (!project) return res.status(404).send("Project not found");

    const isOwnerOrAdmin = await ProjectController.isProjectOwnerOrAdmin(req.user, id);
    if (!isOwnerOrAdmin) return res.status(403).send("Forbidden");

    await project.destroy();
    res.redirect(`/projects`);
  }
}

