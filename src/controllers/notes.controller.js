import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/api-response.js";
import { apiError } from "../utils/api-error.js";

import { ProjectNote } from "../models/notes.models.js";

const getProjectNotes = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  const projectNotes = await ProjectNote.find({
    project: projectId,
  });

  if (!projectNotes || projectNotes.length === 0) {
    throw new apiError(404, "Project notes not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, projectNotes, "Project notes fetched successfully"),
    );
});

const createProjectNote = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { content } = req.body;

  if (!content) {
    throw new apiError(400, "Content is missing!");
  }

  const projectNote = await ProjectNote.create({
    project: projectId,
    createdBy: req.user._id,
    content: content,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, projectNote, "Note created successfully!"));
});

const getNoteDetails = asyncHandler(async (req, res) => {
  const { projectId, noteId } = req.params;
  if (!projectId || !noteId) {
    throw new apiError(400, "Missing projectId or noteId");
  }

  const projectNote = await ProjectNote.findOne({
    _id: noteId,
    project: projectId,
  })
    .populate("createdBy", "username fullName avatar")
    .populate("project", "name");

  if (!projectNote) {
    throw new apiError(404, "No project note found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, projectNote, "Note details fetched successfully"));
});

const updateNote = asyncHandler(async (req, res) => {
  const { projectId, noteId } = req.params;
  const { content } = req.body;

  if (!content || !noteId) {
    throw new apiError(400, "Missing content or noteId");
  }

  // verify ownership .

  const projectNote = await ProjectNote.findOne(
    {
      _id: noteId,
      project: projectId,
    },
    {
      content: content,
    },{
      new : true,
    }
  );

  if (!projectNote) {
    throw new apiError(404, "Note not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, projectNote, "Note updated successfully"));
});

const deleteNote = asyncHandler(async (req, res) => {
  const { projectId, noteId } = req.params;
  if (!noteId) {
    throw new apiError(404, "Note id is missing");
  }

  const deletedNote = await ProjectNote.findOneAndDelete({
    _id: noteId,
    project: projectId,
  });

  if (!deletedNote) {
    throw new apiError(404, "Note not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, deletedNote, "Note deleted  successfully"));
});

export {
  getProjectNotes,
  createProjectNote,
  getNoteDetails,
  deleteNote,
  updateNote,
};
