const express = require("express")
const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")

const User = require("./models/User")
const Task = require("./models/Task")

const app = express()
app.use(express.json())

// CONNECT DB
mongoose.connect("mongodb://localhost:27018/todo_db")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err))

// regisyer user
app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body

    const exist = await User.findOne({ username })
    if (exist) {
      return res.status(400).json({ message: "Username already exists" })
    }

    const hashed = await bcrypt.hash(password, 10)

    const user = await User.create({
      username,
      password: hashed
    })

    res.json({ message: "User created", user })
  } catch (err) {
    res.status(500).json(err)
  }
})

// creater tasks
app.post("/tasks", async (req, res) => {
  try {
    const { title, username } = req.body

    const user = await User.findOne({ username })
    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    const task = await Task.create({
      title,
      user: user._id
    })

    res.json(task)
  } catch (err) {
    res.status(500).json(err)
  }
})

// 
app.put("/tasks/:id/done", async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      {
        isDone: true,
        doneAt: new Date()
      },
      { new: true }
    )

    res.json(task)
  } catch (err) {
    res.status(500).json(err)
  }
})

// get all task
app.get("/tasks", async (req, res) => {
  const tasks = await Task.find().populate("user", "username")
  res.json(tasks)
})

// get by user name
app.get("/tasks/user/:username", async (req, res) => {
  const user = await User.findOne({ username: req.params.username })
  if (!user) return res.status(404).json({ message: "User not found" })

  const tasks = await Task.find({ user: user._id })
  res.json(tasks)
})

// get tast today
app.get("/tasks/today", async (req, res) => {
  const start = new Date()
  start.setHours(0, 0, 0, 0)

  const end = new Date()
  end.setHours(23, 59, 59, 999)

  const tasks = await Task.find({
    createdAt: { $gte: start, $lte: end }
  })

  res.json(tasks)
})

// get task not done
app.get("/tasks/not-done", async (req, res) => {
  const tasks = await Task.find({ isDone: false })
  res.json(tasks)
})

// get task by user name
app.get("/tasks/nguyen", async (req, res) => {
  const users = await User.find({ username: /^nguyen/i })

  const userIds = users.map(u => u._id)

  const tasks = await Task.find({ user: { $in: userIds } })
    .populate("user", "username")

  res.json(tasks)
})


app.listen(3000, () => {
  console.log("Server running at http://localhost:3000")
})