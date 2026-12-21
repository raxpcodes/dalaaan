import {
  getProjectNotes,
  createProjectNote,
  getNoteDetails,
  deleteNote,
  updateNote,
} from "../controllers/notes.controller.js";

import { Router } from "express";

import {
  createNotesValidator,
  updateNoteValidator,
} from "../validators/index.js";

import { validate } from "../middleware/validator.middleware.js";
import { verifyJwt } from "../middleware/auth.middleware.js";

import { validateProjectPermission } from "../middleware/auth.middleware.js";
import { AvailableUserRoles, UserRolesEnum } from "../utils/constants.js";

const router = Router();

router.use(verifyJwt);

router
  .route("/:projectId")
  .get(validateProjectPermission(AvailableUserRoles), getProjectNotes);

router
  .route("/:projectId")
  .post(
    validateProjectPermission([
      UserRolesEnum.ADMIN
    ]),createNotesValidator(),
    validate,
    createProjectNote,
  );


router.route("/:projectId/n/:noteId").get(validateProjectPermission(AvailableUserRoles),getNoteDetails)


router.route("/:projectId/n/:noteId").put(validateProjectPermission([UserRolesEnum.ADMIN]),updateNoteValidator(),validate,updateNote)


router.route("/:projectId/n/:noteId").delete(validateProjectPermission([UserRolesEnum.ADMIN]),deleteNote)

export default router;
