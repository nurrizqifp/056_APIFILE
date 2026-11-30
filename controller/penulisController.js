const db = require("../models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const Author = db.Author;

async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required."
      });
    }

    const existingAuthor = await Author.findOne({
      where: { email }
    });

    if (existingAuthor) {
      return res.status(409).json({
        message: "Email already registered."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const author = await Author.create({
      name,
      email,
      password: hashedPassword
    });

    return res.status(201).json({
      message: "Registration successful.",
      data: {
        id: author.id,
        name: author.name,
        email: author.email
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    const author = await Author.findOne({
      where: { email }
    });

    if (!author) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const validPassword = await bcrypt.compare(
      password,
      author.password
    );

    if (!validPassword) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const token = jwt.sign(
      {
        id: author.id,
        name: author.name,
        email: author.email
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES
      }
    );

    return res.status(200).json({
      message: "Login successful.",
      token
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

module.exports = {
  register,
  login
};
