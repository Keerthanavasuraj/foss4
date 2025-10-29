const mongoose = require("mongoose");
const CommentSchema = new mongoose.Schema({
  user: { type: String, required: true },
  text: { type: String, required: true },
  date: { type: Date, default: Date.now }
});
const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  status: {
    type: String,
    enum: ["TODO", "IN_PROGRESS", "DONE"],
    default: "TODO"
  },
  dueDate: { type: Date },
  priority: {
    type: String,
    enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
    default: "MEDIUM"
  },
  tags: [{ type: String }],
  estimatedHours: { type: Number },
  comments: [CommentSchema]   // <-- added
}, { timestamps: true });
module.exports = mongoose.model("Task", TaskSchema);
// index.js
