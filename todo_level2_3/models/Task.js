const mongoose = require("mongoose")

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },

  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  assignedUsers: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      isDone: { type: Boolean, default: false },
      doneAt: Date
    }
  ],

  isCompleted: { type: Boolean, default: false },

  createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model("Task", taskSchema)