//This is the actual custom validator

import { body } from "express-validator";
import { AvailableTaskStatus, AvailableUserRoles } from "../utils/constants.js";

const userRegisterValidate = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required ! ")
      .isEmail()
      .withMessage("Enter a valid email id !"),
    body("password")
      .trim()
      .notEmpty()
      .withMessage("Password is required !")
      .isLength({ min: 3 })
      .withMessage("Password should be minimum 3 and maximum 15 characters"),
    body("username")
      .trim()
      .notEmpty()
      .withMessage("Username is required !")
      .isLowercase()
      .isLength({ min: 3 })
      .withMessage("username should be minimum 3 characters."),
    body("fullname").optional().trim(),
  ];
};

const userLoginValidate = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("email is required !")
      .isEmail()
      .withMessage("Enter a valid email address !"),
    body("password").trim().notEmpty().withMessage("Password is required"),
    body("username").optional().trim().isLowercase().isLength({ min: 3 }),
  ];
};

const createProjectValidator = () => {
  return [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("description").optional().trim(),
  ];
};

const addMembersToProjectValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Email is invalid"),
    body("role")
      .notEmpty()
      .withMessage("Role is required")
      .isIn(AvailableUserRoles)
      .withMessage("Invalid Role"),
  ];
};

const updateProjectValidator = () => {
  return [
    body("name")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Name can't be empty"),
    body("description").optional().trim(),
  ];
};

const updateMemberRoleValidator = () => {
  return [
    body("newRole")
      .notEmpty()
      .withMessage("Role cannot be empty")
      .isIn(AvailableUserRoles)
      .withMessage("Invalid Role"),
  ];
};

const createTaskValidator = () => {
  return [
    body("title").trim().notEmpty().withMessage("Name is required"),
    body("description").optional().trim(),
    body("status")
      .trim()
      .toLowerCase()
      .optional()
      .isIn(AvailableTaskStatus)
      .withMessage("Invalid task status"),
    body("assignedTo")
      .trim()
      .notEmpty()
      .withMessage("Assigned to is required")
      .isMongoId()
      .withMessage("Not a valid MongoId"),
  ];
};

const updateTaskValidator = () => {
  return [
    body("title").optional().trim(),
    body("description").optional().trim(),
    body("assignedTo")
      .optional()
      .trim()
      .isMongoId()
      .withMessage("Not a valid MongoId"),
    body("status")
      .trim()
      .optional()
      .isIn(AvailableTaskStatus)
      .withMessage("Invalid task status"),
  ];
};

const createSubtaskValidator = () => {
  return [
    body("title").trim().notEmpty().withMessage("Name is required"),
    body("description").optional().trim(),
    body("status").optional().trim().isBoolean()
  ];
};

const updateSubtaskValidator = () => {
  return [
    body("name").trim().optional(),
    body("description").optional().trim(),
    body("isCompleted").optional().trim().isBoolean(),
  ];
};

const createNotesValidator =()=>{
  return [
    body("content").trim().notEmpty().withMessage("Notes can't be empty")
  ]
}

const updateNoteValidator = ()=>{
   return [
    body("content").trim().notEmpty().withMessage("Notes can't be empty")
  ]
}

export {
  userRegisterValidate,
  userLoginValidate,
  createProjectValidator,
  addMembersToProjectValidator,
  updateMemberRoleValidator,
  updateProjectValidator,
  createTaskValidator,
  createSubtaskValidator,
  updateTaskValidator,
  updateSubtaskValidator,
  createNotesValidator,
  updateNoteValidator,
};
