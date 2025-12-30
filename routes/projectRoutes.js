import express from "express";
import  ProjectController  from "../controllers/projectsController.js";
import multer from "multer";
import path from "path";
import AttachmentsController from "../controllers/attachmentsController.js";
import ThreadsController from "../controllers/threadsController.js";
import MessagesController from "../controllers/messagesController.js";

export const projectRouter = express.Router();

function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    res.redirect('/auth/login');
}

const upload = multer({
  dest: path.join(process.cwd(), "public", "uploads"),
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Protect routes (must come before the generic "/:id" route)
projectRouter.get("/", ensureAuthenticated, ProjectController.AllProjects);
projectRouter.get("/add", ensureAuthenticated, ProjectController.AddProject);
projectRouter.post("/add", ensureAuthenticated, ProjectController.AddProjectPost);
projectRouter.get("/edit-profile", ensureAuthenticated, ProjectController.EditProject);
projectRouter.get("/:id/edit", ensureAuthenticated, ProjectController.EditProjectById);
projectRouter.post("/:id/edit", ensureAuthenticated, ProjectController.UpdateProject);
projectRouter.post("/:id/delete", ensureAuthenticated, ProjectController.DeleteProject);
projectRouter.post("/:id/members", ensureAuthenticated, ProjectController.AddMember);
projectRouter.post("/:id/members/remove", ensureAuthenticated, ProjectController.RemoveMember);
projectRouter.get("/:id/members", ensureAuthenticated, ProjectController.GetMembers);

// Attachments (project-scoped)
projectRouter.post(
  "/:projectId/attachments",
  ensureAuthenticated,
  upload.array("attachments", 10),
  AttachmentsController.create
);
projectRouter.post(
  "/:projectId/attachments/:attachmentId/delete",
  ensureAuthenticated,
  AttachmentsController.destroy
);

// Threads (project-scoped)
projectRouter.get("/:projectId/threads/new", ensureAuthenticated, ThreadsController.new);
projectRouter.post("/:projectId/threads", ensureAuthenticated, ThreadsController.create);
projectRouter.get("/:projectId/threads/:threadId", ensureAuthenticated, ThreadsController.show);
projectRouter.get("/:projectId/threads/:threadId/edit", ensureAuthenticated, ThreadsController.edit);
projectRouter.post("/:projectId/threads/:threadId/edit", ensureAuthenticated, ThreadsController.update);
projectRouter.post("/:projectId/threads/:threadId/delete", ensureAuthenticated, ThreadsController.destroy);

// Messages (inside thread)
projectRouter.post(
  "/:projectId/threads/:threadId/messages",
  ensureAuthenticated,
  MessagesController.create
);
projectRouter.post(
  "/:projectId/threads/:threadId/messages/:messageId/edit",
  ensureAuthenticated,
  MessagesController.update
);
projectRouter.post(
  "/:projectId/threads/:threadId/messages/:messageId/delete",
  ensureAuthenticated,
  MessagesController.destroy
);

// Project view (auth required) - keep LAST so it doesn't catch "/add" etc.
projectRouter.get("/:id", ensureAuthenticated, ProjectController.ViewProject);
