const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Student = require("../models/Student");
const Grievance = require("../models/Grievance");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// Register new student
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    const existingStudent = await Student.findOne({ email });

    if (existingStudent) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const student = await Student.create({
      name,
      email,
      password: hashedPassword
    });

    res.status(201).json({
      message: "Registration successful",
      student: {
        id: student._id,
        name: student.name,
        email: student.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
});

// Login student and return JWT token
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please enter email and password" });
    }

    const student = await Student.findOne({ email });

    if (!student) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, student.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      message: "Login successful",
      token: createToken(student._id),
      student: {
        id: student._id,
        name: student.name,
        email: student.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed", error: error.message });
  }
});

// Search grievances by title
router.get("/grievances/search", protect, async (req, res) => {
  try {
    const title = req.query.title || "";

    const grievances = await Grievance.find({
      user: req.user._id,
      title: { $regex: title, $options: "i" }
    }).sort({ createdAt: -1 });

    res.json(grievances);
  } catch (error) {
    res.status(500).json({ message: "Search failed", error: error.message });
  }
});

// Create grievance
router.post("/grievances", protect, async (req, res) => {
  try {
    const { title, description, category, status } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: "Please fill all grievance fields" });
    }

    const grievance = await Grievance.create({
      title,
      description,
      category,
      status: status || "Pending",
      user: req.user._id
    });

    res.status(201).json({
      message: "Grievance submitted successfully",
      grievance
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create grievance", error: error.message });
  }
});

// Get all grievances of logged-in student
router.get("/grievances", protect, async (req, res) => {
  try {
    const grievances = await Grievance.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(grievances);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch grievances", error: error.message });
  }
});

// Get single grievance by id
router.get("/grievances/:id", protect, async (req, res) => {
  try {
    const grievance = await Grievance.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }

    res.json(grievance);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch grievance", error: error.message });
  }
});

// Update grievance by id
router.put("/grievances/:id", protect, async (req, res) => {
  try {
    const { title, description, category, status } = req.body;

    const grievance = await Grievance.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }

    grievance.title = title || grievance.title;
    grievance.description = description || grievance.description;
    grievance.category = category || grievance.category;
    grievance.status = status || grievance.status;

    const updatedGrievance = await grievance.save();

    res.json({
      message: "Grievance updated successfully",
      grievance: updatedGrievance
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update grievance", error: error.message });
  }
});

// Delete grievance by id
router.delete("/grievances/:id", protect, async (req, res) => {
  try {
    const grievance = await Grievance.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!grievance) {
      return res.status(404).json({ message: "Grievance not found" });
    }

    await grievance.deleteOne();

    res.json({ message: "Grievance deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete grievance", error: error.message });
  }
});

module.exports = router;
