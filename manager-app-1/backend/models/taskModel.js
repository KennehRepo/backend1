const mongoose = require('mongoose'); // import mongoose


const taskSchema = new mongoose.Schema(
    {
        name: {
        type: String,
        required: [true, 'please add a task'],
    },
    completed: {
        type: Boolean,
        required: true,
        default: false,
    },


},
{
    timestamps: true, //automatically adds createdAt and updated fields

}
);

const Task = mongoose.model('Task', taskSchema);  //export task module

module.exports = Task;



// const mongoose = require("mongoose");

// const taskSchema = new mongoose.Schema(
//   {
//     name: {
//       type: String,
//       required: [true, "Please add a task."],
//       trim: true,
//       maxlength: [200, "Task name cannot exceed 200 characters."],
//     },
//     completed: {
//       type: Boolean,
//       default: false,
//     },
//   },
//   { timestamps: true }
// );

// module.exports = mongoose.models.Task || mongoose.model("Task", taskSchema);
