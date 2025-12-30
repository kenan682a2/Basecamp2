import { ProjectModel } from "../models/Project.js";
import ProjectMemberModel from "../models/ProjectMember.js";
import { ThreadModel } from "../models/Thread.js";
import { MessageModel } from "../models/Message.js";

export default class MessagesController {
  static async create(req, res) {
    const projectId = req.params.projectId;
    const threadId = req.params.threadId;
    const { body } = req.body;

    const project = await ProjectModel.findByPk(projectId);
    if (!project) return res.status(404).send("Project not found");

    const thread = await ThreadModel.findOne({ where: { id: threadId, projectId } });
    if (!thread) return res.status(404).send("Thread not found");

    const isAdmin = req.user && req.user.isAdmin;
    const isOwner = req.user && project.ownerEmail === req.user.email;
    const isMember = req.user ? await project.hasMember(req.user.id) : false;

    if (!isAdmin && !isOwner && !isMember) return res.status(403).send("Forbidden");

    const cleanBody = (body || "").trim();
    if (!cleanBody) return res.redirect(`/projects/${projectId}/threads/${threadId}?error=message_required`);

    try {
      await MessageModel.create({ threadId: thread.id, userId: req.user.id, body: cleanBody });
      return res.redirect(`/projects/${projectId}/threads/${threadId}`);
    } catch (err) {
      console.error(err);
      return res.redirect(`/projects/${projectId}/threads/${threadId}?error=message_error`);
    }
  }

  static async update(req, res) {
    const projectId = req.params.projectId;
    const threadId = req.params.threadId;
    const messageId = req.params.messageId;
    const { body } = req.body;

    const project = await ProjectModel.findByPk(projectId);
    if (!project) return res.status(404).send("Project not found");

    const thread = await ThreadModel.findOne({ where: { id: threadId, projectId } });
    if (!thread) return res.status(404).send("Thread not found");

    const message = await MessageModel.findOne({ where: { id: messageId, threadId: thread.id } });
    if (!message) return res.status(404).send("Message not found");

    const isAdmin = req.user && req.user.isAdmin;
    const isOwner = req.user && project.ownerEmail === req.user.email;
    const isProjectAdmin = !!(req.user && (await ProjectMemberModel.findOne({ where: { projectId, userId: req.user.id, role: "admin" } })));
    const isAuthor = req.user && message.userId === req.user.id;

    if (!isAdmin && !isOwner && !isProjectAdmin && !isAuthor) return res.status(403).send("Forbidden");

    const cleanBody = (body || "").trim();
    if (!cleanBody) return res.redirect(`/projects/${projectId}/threads/${threadId}?error=message_required`);

    try {
      await message.update({ body: cleanBody });
      return res.redirect(`/projects/${projectId}/threads/${threadId}`);
    } catch (err) {
      console.error(err);
      return res.redirect(`/projects/${projectId}/threads/${threadId}?error=message_error`);
    }
  }

  static async destroy(req, res) {
    const projectId = req.params.projectId;
    const threadId = req.params.threadId;
    const messageId = req.params.messageId;

    const project = await ProjectModel.findByPk(projectId);
    if (!project) return res.status(404).send("Project not found");

    const thread = await ThreadModel.findOne({ where: { id: threadId, projectId } });
    if (!thread) return res.status(404).send("Thread not found");

    const message = await MessageModel.findOne({ where: { id: messageId, threadId: thread.id } });
    if (!message) return res.status(404).send("Message not found");

    const isAdmin = req.user && req.user.isAdmin;
    const isOwner = req.user && project.ownerEmail === req.user.email;
    const isProjectAdmin = !!(req.user && (await ProjectMemberModel.findOne({ where: { projectId, userId: req.user.id, role: "admin" } })));
    const isAuthor = req.user && message.userId === req.user.id;

    if (!isAdmin && !isOwner && !isProjectAdmin && !isAuthor) return res.status(403).send("Forbidden");

    try {
      await message.destroy();
      return res.redirect(`/projects/${projectId}/threads/${threadId}`);
    } catch (err) {
      console.error(err);
      return res.redirect(`/projects/${projectId}/threads/${threadId}?error=message_error`);
    }
  }
}
