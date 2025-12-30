import fs from "fs";
import path from "path";
import { ProjectModel } from "../models/Project.js";
import ProjectMemberModel from "../models/ProjectMember.js";
import { AttachmentModel } from "../models/Attachment.js";

export default class AttachmentsController {
  static async create(req, res) {
    const projectId = req.params.projectId;
    const project = await ProjectModel.findByPk(projectId);
    if (!project) return res.status(404).send("Project not found");

    const isAdmin = req.user && req.user.isAdmin;
    const isOwner = req.user && project.ownerEmail === req.user.email;
    const isMember = req.user ? await project.hasMember(req.user.id) : false;

    if (!isAdmin && !isOwner && !isMember) return res.status(403).send("Forbidden");

    const files = Array.isArray(req.files) ? req.files : [];
    if (!files.length) return res.redirect(`/projects/${projectId}?error=no_file`);

    try {
      await AttachmentModel.bulkCreate(
        files.map((f) => ({
          projectId,
          userId: req.user.id,
          originalName: f.originalname,
          storedName: f.filename,
          mimeType: f.mimetype,
          size: f.size,
          url: `/uploads/${f.filename}`,
        }))
      );
      return res.redirect(`/projects/${projectId}?success=attachment_added`);
    } catch (err) {
      console.error(err);
      return res.redirect(`/projects/${projectId}?error=attachment_error`);
    }
  }

  static async destroy(req, res) {
    const projectId = req.params.projectId;
    const attachmentId = req.params.attachmentId;

    const project = await ProjectModel.findByPk(projectId);
    if (!project) return res.status(404).send("Project not found");

    const attachment = await AttachmentModel.findOne({ where: { id: attachmentId, projectId } });
    if (!attachment) return res.status(404).send("Attachment not found");

    const isAdmin = req.user && req.user.isAdmin;
    const isOwner = req.user && project.ownerEmail === req.user.email;
    const isProjectAdmin = !!(req.user && (await ProjectMemberModel.findOne({ where: { projectId, userId: req.user.id, role: "admin" } })));
    const isUploader = req.user && attachment.userId === req.user.id;

    if (!isAdmin && !isOwner && !isProjectAdmin && !isUploader) return res.status(403).send("Forbidden");

    try {
      const storedName = attachment.storedName;
      await attachment.destroy();

      const filePath = path.join(process.cwd(), "public", "uploads", storedName);
      fs.promises.unlink(filePath).catch(() => undefined);

      return res.redirect(`/projects/${projectId}?success=attachment_removed`);
    } catch (err) {
      console.error(err);
      return res.redirect(`/projects/${projectId}?error=attachment_error`);
    }
  }
}
