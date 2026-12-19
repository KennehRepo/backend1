const mongoose = require("mongoose");
const Task = require("../models/taskModel");
const validId = (id) => mongoose.Types.ObjectId.isValid(id);

const createTask = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (!name) 
       return res.status(400).json({ 
      success: false, message: "Task name is required." 
    });
    const task = await Task.create({ 
      name, completed: Boolean(req.body.completed) 
    });
    return res.status(201).json(task);
  } catch (error) { 
    return res.status(500).json({ 
      success: false, message: error.message 
    }); }
};

const getTasks = async (_req, res) => {
  try { 
    return res.status(200).json(await Task.find().sort({ createdAt: -1 })); }
  catch (error) { 
    return res.status(500).json({ 
      success: false, message: error.message 
    }); }
};

const getTask = async (req, res) => {
  try {
    if (!validId(req.params.id)) 
      return res.status(400).json({ 
    success: false, message: "Invalid task ID." 
  });
    const task = await Task.findById(req.params.id);
    if (!task) 
      return res.status(404).json({ 
      success: false, message: "Task not found." 
    });
    return res.status(200).json(task);
  } catch (error) { 
    return res.status(500).json({ 
      success: false, message: error.message }); }
};

const deleteTask = async (req, res) => {
  try {
    if (!validId(req.params.id)) 
      return res.status(400).json({ 
    success: false, message: "Invalid task ID." 
  });
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) 
      return res.status(404).json({ 
    success: false, message: "Task not found." 
  });
    return res.status(200).json({ success: true, message: "Task deleted successfully." });
  } catch (error) { 
    return res.status(500).json({ 
      success: false, message: error.message 
    }); }
};

const updateTask = async (req, res) => {
  try {
    if (!validId(req.params.id)) 
      return res.status(400).json({ 
    success: false, message: "Invalid task ID." 
  });
    const updates = {};
    if (Object.prototype.hasOwnProperty.call(req.body, "name")) {
      if (typeof req.body.name !== "string" || !req.body.name.trim()) 
        return res.status(400).json({ 
      success: false, message: "Task name cannot be empty." 
    });
      updates.name = req.body.name.trim();
    }
    if (Object.prototype.hasOwnProperty.call(req.body, "completed")) {
      if (typeof req.body.completed !== "boolean") 
        return res.status(400).json({ 
      success: false, message: "Completed must be true or false." 
    });
      updates.completed = req.body.completed;
    }
    if (!Object.keys(updates).length) 
      return res.status(400).json({ 
    success: false, message: "No valid task fields supplied." 
  });
    const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!task) 
      return res.status(404).json({ 
    success: false, message: "Task not found."   
  });
    return res.status(200).json(task);
  } catch (error) { 
    return res.status(500).json({ 
      success: false, message: error.message 
    }); }
};

module.exports = { 
  createTask, 
  getTasks, 
  getTask, 
  deleteTask, 
  updateTask 
};





// const mongoose = require("mongoose");
// const Task = require("../models/taskModel");

// const createTask = async (req, res, next) => {
//   try {
//     const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
//     if (!name) {
//       return res.status(400).json({ success: false, message: "Task name is required." });
//     }

//     const task = await Task.create({
//       name,
//       completed: Boolean(req.body.completed),
//     });
//     return res.status(201).json({ success: true, data: task });
//   } catch (error) {
//     return next(error);
//   }
// };

// const getTasks = async (_req, res, next) => {
//   try {
//     const tasks = await Task.find().sort({ createdAt: -1 }).lean();
//     return res.status(200).json({ success: true, count: tasks.length, data: tasks });
//   } catch (error) {
//     return next(error);
//   }
// };

// const getTask = async (req, res, next) => {
//   try {
//     const { id } = req.params;
//     if (!mongoose.isValidObjectId(id)) {
//       return res.status(400).json({ success: false, message: "Invalid task ID." });
//     }
//     const task = await Task.findById(id);
//     if (!task) {
//       return res.status(404).json({ success: false, message: `Task ${id} was not found.` });
//     }
//     return res.status(200).json({ success: true, data: task });
//   } catch (error) {
//     return next(error);
//   }
// };

// const updateTask = async (req, res, next) => {
//   try {
//     const { id } = req.params;
//     if (!mongoose.isValidObjectId(id)) {
//       return res.status(400).json({ success: false, message: "Invalid task ID." });
//     }

//     const updates = {};
//     if (typeof req.body.name === "string") {
//       const name = req.body.name.trim();
//       if (!name) {
//         return res.status(400).json({ success: false, message: "Task name cannot be empty." });
//       }
//       updates.name = name;
//     }
//     if (typeof req.body.completed === "boolean") updates.completed = req.body.completed;
//     if (!Object.keys(updates).length) {
//       return res.status(400).json({ success: false, message: "No valid task fields supplied." });
//     }

//     const task = await Task.findByIdAndUpdate(id, updates, {
//       new: true,
//       runValidators: true,
//     });
//     if (!task) {
//       return res.status(404).json({ success: false, message: `Task ${id} was not found.` });
//     }
//     return res.status(200).json({ success: true, data: task });
//   } catch (error) {
//     return next(error);
//   }
// };

// const deleteTask = async (req, res, next) => {
//   try {
//     const { id } = req.params;
//     if (!mongoose.isValidObjectId(id)) {
//       return res.status(400).json({ success: false, message: "Invalid task ID." });
//     }
//     const task = await Task.findByIdAndDelete(id);
//     if (!task) {
//       return res.status(404).json({ success: false, message: `Task ${id} was not found.` });
//     }
//     return res.status(200).json({ success: true, message: "Task deleted successfully." });
//   } catch (error) {
//     return next(error);
//   }
// };

// module.exports = { createTask, getTasks, getTask, updateTask, deleteTask };
