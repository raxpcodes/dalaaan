
import { Task } from "../models/task.models.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/api-response.js";
import { apiError } from "../utils/api-error.js";
import mongoose from "mongoose";


import { Subtask } from "../models/subtask.models.js";

const createTask = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, status } = req.body;
  const { projectId } = req.params;
  const files = req.files || [];

  const attachment = files.map((file) => {
    return {
      url: `${process.env.SERVER_URL}/images/${file.filename}`,
      size: file.size,
      mimeType: file.mimetype,
    };
  });

  //since create method , by itself cast strings into mongoose objects ; we don't need to do that manually , however remember aggregation method doesn't do that.

  const task = await Task.create({
    title: title,
    description,
    project: projectId,
    assignedTo: assignedTo
      ? new mongoose.Types.ObjectId(assignedTo)
      : undefined,
    assignedBy: req.user._id,
    status: status, //by default it is set to taskprogressenum.todo
    attachment: attachment,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { task }, "Task created successfully!"));
});

const getProjectTask = asyncHandler(async (req, res) => {
  //get all tasks of a project ie GET /:projectId - List project tasks (secured, role-based)

  const { projectId } = req.params;
  if (!projectId) {
    throw new apiError(400, "project id is missing");
  }



  const tasks = await Task.find({
    project: projectId,
  }).populate("assignedTo", "avatar username fullName");

  //returns all values in an array ; if no task , you get an empty array

  return res
    .status(200)
    .json(new ApiResponse(200, tasks, "tasks fetched successfully!"));
});

const getTaskById = asyncHandler(async (req, res) => {
  // GET /:projectId/t/:taskId - Get task details (secured, role-based)

  //Client also wants to see all the subtasks as well, it he is clicking on a task.
  const { projectId, taskId } = req.params;

  if (!projectId || !taskId) {
    throw new apiError(400, "projectId or taskId is missing");
  }


  const task = await  Task.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(taskId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "assignedBy",
        foreignField: "_id",
        as: "assignedTo",
        pipeline: [
          {
            $project : {
              _id: 1,
            username: 1,
            avatar: 1,
            fullName: 1,
            }
          },
        ],
      },
    },
    {
      $lookup: {
        from: "subtasks",
        localField: "_id",
        foreignField: "task",
        as: "subtasks",
        pipeline: [
          {
            $lookup: {
              from: "users",
              localField: "createdBy",
              foreignField: "_id",
              as: "createdBy",
              pipeline: [
                {
                  $project: {
                    username: 1,
                    fullName: 1,
                    _id: 1,
                    avatar: 1,
                  },
                },
                {
                  $addFields: {
                    createdBy: {
                      $arrayElemAt: ["$createdBy", 0],
                    },
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      $addFields: {
        assignedTo: {
          $arrayElemAt: ["$assignedTo", 0],
        },
      },
    },
  ]);
  if (!task || task.length === 0) {
    throw new apiError(404, "Task not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Task feteched successfully"));
});

const updateTask = asyncHandler(async (req, res) => {
  const { title, description, status, assignedTo } = req.body;

  const { projectId, taskId } = req.params;

  if (!taskId) {
    throw new apiError(400, "taskId is missing.");
  }



  const files = req.files || [];

  const attachments = files.map((file) => {
    return {
      url: `${process.env.SERVER_URL}/images/${file.filename}`,
      size: file.size,
      mimeType: file.mimetype,
    };
  });

  const task = await Task.findByIdAndUpdate(
    taskId,
    {
      $push: { attachment: { $each: attachments } }, // using push method on attachments array.
      $set: {
        title: title,
        description: description,
        assignedTo: assignedTo,
        status: status,
      },
    },
    {
      new: true,
    },
  );

  return res
    .status(200)
    .json(new ApiResponse(200, task, "task updated successfully."));
});

const deleteTask = asyncHandler(async (req, res) => {
  const { projectId, taskId } = req.params;

  if (!taskId) {
    throw new apiError(400, "projectId or taskId is missing.");
  }


  
  const task = await Task.findOneAndDelete({
    _id:taskId,
    project:projectId,
  });
  
 
  if (!task) {
    throw new apiError(404, "task not found");
  }

   await Subtask.deleteMany({
    task: taskId,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Task deleted successfully "));
});

const createSubtask = asyncHandler(async (req, res) => {
  const { projectId, taskId } = req.params;
  const { title, description, status } = req.body;

  if (!taskId) {
    throw new apiError(400, "taskId is missing.");
  }


  const task = await Task.findOne({
  _id : taskId,
    project : projectId,
  });

  if (!task) {
    throw new apiError(404, "task not found");
  }

  const subtask = await Subtask.create({
    title: title,
    description: description,
    createdBy: req.user._id,
    task: taskId,
    isCompleted: status,
  });

  if (!subtask) {
    throw new ApiResponse(500, "Something went wrong ");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, subtask, "Subtask created successfully"));
});

const updateSubtask = asyncHandler(async (req, res) => {
  const { projectId, subTaskId } = req.params;
  const { title, description, isCompleted } = req.body;

  if (!subTaskId) {
    throw new apiError(400, "subtask Id is missing.");
  }

  

  //How would you check ownership of subtask , if there is no project field in your subtask schema? and you have to make sure that this particular subtask belong this particular project.

  const subTask = await Subtask.findById(subTaskId);

    if(!subTask){
    throw new apiError(404 ,"Subtask not found")
  }


  const ownership = await Task.findOne({
    _id: subTask.task,
    project: projectId,
  });

  //this way we linked both subtask and project , using task.

  if (!ownership) {
    throw new apiError(400, "subtask not found");
  }


   const updatedSubTask = await Subtask.findByIdAndUpdate(subTaskId, {
    $set : {
      title : title,
      description : description,
      isCompleted : isCompleted,
    }
  } , {
    new : true,
  })

  return res.status(200).json(new ApiResponse(200, updatedSubTask , "subtask updated successfully"));
});

const deleteSubtask = asyncHandler(async(req,res)=>{

  const {projectId , subTaskId} = req.params

  if(!projectId || !subTaskId){
    throw new apiError(400 ,"Missing project id or subtask id")
  }


  //write an ownership check

  const subTask = await Subtask.findById(subTaskId);

  if(!subTask){
    throw new apiError(404 ,"Subtask not found")
  }

  const ownership = await Task.findOne({
    _id: subTask.task,
    project: projectId,
  });

  //this way we linked both subtask and project , using task.

  if (!ownership) {
    throw new apiError(404, "subtask not found");
  }

  const deletedSubtask = await Subtask.deleteOne({
    _id:subTaskId
  })


  return res.status(200).json(new ApiResponse(200 ,deletedSubtask ,"Subtask deleted successfully"))
})


export { 
  createTask,
  updateTask,
  getTaskById,
  getProjectTask,
  deleteTask,
  createSubtask,
  updateSubtask,
  deleteSubtask
}