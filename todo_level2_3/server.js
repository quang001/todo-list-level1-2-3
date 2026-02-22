const express = require("express")
const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")

const User = require("./models/User")
const Task = require("./models/Task")

const app = express()

app.use(express.urlencoded({ extended: true }))
app.set("view engine", "ejs")

mongoose.connect("mongodb://localhost:27018/todo_full")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err))

// home page
app.get("/", async (req, res) => {
  const tasks = await Task.find().populate("assignedUsers.user")
  const users = await User.find()
  res.render("index", { tasks, users })
})

// register
app.post("/register", async (req, res) => {
  const { username, password, role } = req.body

  const exist = await User.findOne({ username })
  if (exist) return res.send("Username already exists")

  const hashed = await bcrypt.hash(password, 10)

  await User.create({ username, password: hashed, role })
  res.redirect("/")
})

app.post("/delete/:id", async (req, res) => {
  await Task.findByIdAndDelete(req.params.id)
  res.redirect("/")
})

// creater tast by admin
app.post("/create-task", async (req, res) => {
  const { title, adminUsername, assignedUsers } = req.body

  const admin = await User.findOne({ username: adminUsername })

  if (!admin || admin.role !== "admin")
    return res.send("Only admin can create task")

  const selectedUsers = await User.find({
    _id: { $in: assignedUsers }
  })

  const assignedData = selectedUsers.map(u => ({
    user: u._id
  }))

  await Task.create({
    title,
    owner: admin._id,
    assignedUsers: assignedData
  })

  res.redirect("/")
})

// mark done
app.post("/done/:taskId/:userId", async (req, res) => {
  const task = await Task.findById(req.params.taskId)

  const assigned = task.assignedUsers.find(
    a => a.user.toString() === req.params.userId
  )

  if (!assigned) return res.redirect("/")

  assigned.isDone = true
  assigned.doneAt = new Date()

  const allDone = task.assignedUsers.every(a => a.isDone)

  if (allDone) task.isCompleted = true

  await task.save()
  res.redirect("/")
})

app.listen(3000, () => console.log("Server running at http://localhost:3000"))