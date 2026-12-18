
const User = require("../models/user.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER USER
exports.registerUser = async (req, res) => {
  try {
    const {
      fullName,
      email,
      institution,
      faculty,
      password
    } = req.body;

    // Check required fields
    if (
      !fullName ||
      !email ||
      !institution ||
      !faculty ||
      !password
    ) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    // Check password length
    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters"
      });
    }

    // Check existing email
    const existingUser = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists"
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      fullName,
      email: email.toLowerCase().trim(),
      institution,
      faculty,
      password: hashedPassword
    });

    res.status(201).json({
      message: "Registration successful. Please log in.",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        institution: user.institution,
        faculty: user.faculty
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Registration failed",
      error: error.message
    });
  }
};


// LOGIN USER
exports.loginUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        message: "Full name, email and password are required"
      });
    }

    // Find user by email
    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid login details"
      });
    }

    // Verify full name
    if (
      user.fullName.toLowerCase().trim() !==
      fullName.toLowerCase().trim()
    ) {
      return res.status(401).json({
        message: "Invalid login details"
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid login details"
      });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        institution: user.institution,
        faculty: user.faculty
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Login failed",
      error: error.message
    });
  }
};
