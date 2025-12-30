import { ProjectModel } from "../models/Project.js";
import ProjectMemberModel from "../models/ProjectMember.js";
import { ThreadModel } from "../models/Thread.js";
import { MessageModel } from "../models/Message.js";
import { UserModel } from "../models/User.js";

export default class ThreadsController {
  static async new(req, res) {
    const projectId = req.params.projectId;
    const project = await ProjectModel.findByPk(projectId);
    if (!project) return res.status(404).send("Project not found");

    const isAdmin = req.user && req.user.isAdmin;
    const isOwner = req.user && project.ownerEmail === req.user.email;
    const isProjectAdmin = !!(req.user && (await ProjectMemberModel.findOne({ where: { projectId, userId: req.user.id, role: "admin" } })));

    if (!isAdmin && !isOwner && !isProjectAdmin) return res.status(403).send("Forbidden");

    return res.render("pages/threads/new", {
      showNavbar: true,
      pageCSS: "/css/projected.css",
      project,
    });
  }

  static async create(req, res) {
    const projectId = req.params.projectId;
    const { title } = req.body;

    const project = await ProjectModel.findByPk(projectId);
    if (!project) return res.status(404).send("Project not found");

    const isAdmin = req.user && req.user.isAdmin;
    const isOwner = req.user && project.ownerEmail === req.user.email;
    const isProjectAdmin = !!(req.user && (await ProjectMemberModel.findOne({ where: { projectId, userId: req.user.id, role: "admin" } })));

    if (!isAdmin && !isOwner && !isProjectAdmin) return res.status(403).send("Forbidden");

    const cleanTitle = (title || "").trim();
    if (!cleanTitle) return res.redirect(`/projects/${projectId}?error=thread_title_required`);

    try {
      const thread = await ThreadModel.create({ projectId, title: cleanTitle, userId: req.user.id });
      return res.redirect(`/projects/${projectId}/threads/${thread.id}`);
    } catch (err) {
      console.error(err);
      return res.redirect(`/projects/${projectId}?error=thread_error`);
    }
  }

  static async show(req, res) {
    const projectId = req.params.projectId;
    const threadId = req.params.threadId;

    const project = await ProjectModel.findByPk(projectId);
    if (!project) return res.status(404).send("Project not found");

    const thread = await ThreadModel.findOne({ where: { id: threadId, projectId } });
    if (!thread) return res.status(404).send("Thread not found");

    const isAdmin = req.user && req.user.isAdmin;
    const isOwner = req.user && project.ownerEmail === req.user.email;
    const isMember = req.user ? await project.hasMember(req.user.id) : false;
    const isProjectAdmin = !!(req.user && (await ProjectMemberModel.findOne({ where: { projectId, userId: req.user.id, role: "admin" } })));

    if (!isAdmin && !isOwner && !isMember) return res.status(403).send("Forbidden");

    const messages = await MessageModel.findAll({
      where: { threadId: thread.id },
      include: [{ model: UserModel, as: "author", attributes: ["id", "email", "name"] }],
      order: [["id", "ASC"]],
    });

    return res.render("pages/threads/show", {
      showNavbar: true,
      pageCSS: "/css/projected.css",
      project,
      thread,
      messages,
      canEditThread: !!(isAdmin || isOwner || isProjectAdmin),
      canPostMessage: !!(isAdmin || isOwner || isMember),
      currentUserId: req.user ? req.user.id : null,
    });
  }

  static async edit(req, res) {
    const projectId = req.params.projectId;
    const threadId = req.params.threadId;

    const project = await ProjectModel.findByPk(projectId);
    if (!project) return res.status(404).send("Project not found");

    const thread = await ThreadModel.findOne({ where: { id: threadId, projectId } });
    if (!thread) return res.status(404).send("Thread not found");

    const isAdmin = req.user && req.user.isAdmin;
    const isOwner = req.user && project.ownerEmail === req.user.email;
    const isProjectAdmin = !!(req.user && (await ProjectMemberModel.findOne({ where: { projectId, userId: req.user.id, role: "admin" } })));

    if (!isAdmin && !isOwner && !isProjectAdmin) return res.status(403).send("Forbidden");

    return res.render("pages/threads/edit", {
      showNavbar: true,
      pageCSS: "/css/projected.css",
      project,
      thread,
    });
  }

  static async update(req, res) {
    const projectId = req.params.projectId;
    const threadId = req.params.threadId;
    const { title } = req.body;

    const project = await ProjectModel.findByPk(projectId);
    if (!project) return res.status(404).send("Project not found");

    const thread = await ThreadModel.findOne({ where: { id: threadId, projectId } });
    if (!thread) return res.status(404).send("Thread not found");

    const isAdmin = req.user && req.user.isAdmin;
    const isOwner = req.user && project.ownerEmail === req.user.email;
    const isProjectAdmin = !!(req.user && (await ProjectMemberModel.findOne({ where: { projectId, userId: req.user.id, role: "admin" } })));

    if (!isAdmin && !isOwner && !isProjectAdmin) return res.status(403).send("Forbidden");

    const cleanTitle = (title || "").trim();
    if (!cleanTitle) return res.redirect(`/projects/${projectId}/threads/${threadId}/edit?error=thread_title_required`);

    try {
      await thread.update({ title: cleanTitle });
      return res.redirect(`/projects/${projectId}/threads/${threadId}`);
    } catch (err) {
      console.error(err);
      return res.redirect(`/projects/${projectId}/threads/${threadId}/edit?error=thread_error`);
    }
  }

  static async destroy(req, res) {
    const projectId = req.params.projectId;
    const threadId = req.params.threadId;

    const project = await ProjectModel.findByPk(projectId);
    if (!project) return res.status(404).send("Project not found");

    const thread = await ThreadModel.findOne({ where: { id: threadId, projectId } });
    if (!thread) return res.status(404).send("Thread not found");

    const isAdmin = req.user && req.user.isAdmin;
    const isOwner = req.user && project.ownerEmail === req.user.email;
    const isProjectAdmin = !!(req.user && (await ProjectMemberModel.findOne({ where: { projectId, userId: req.user.id, role: "admin" } })));

    if (!isAdmin && !isOwner && !isProjectAdmin) return res.status(403).send("Forbidden");

    try {
      await thread.destroy();
      return res.redirect(`/projects/${projectId}?success=thread_removed`);
    } catch (err) {
      console.error(err);
      return res.redirect(`/projects/${projectId}?error=thread_error`);
    }
  }
}
