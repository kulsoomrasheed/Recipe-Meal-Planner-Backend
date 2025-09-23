const express = require("express");
const userRouter = express.Router();
const bcrypt = require("bcrypt");
var jwt = require("jsonwebtoken");
const { UserModel } = require("../model/user.model");

userRouter.get("/:id", async (req, res) => {
  let id = req.params.id;

  try {
    const users = await UserModel.findOne({ _id: id });
    res.status(200).json({ users });
  } catch (e) {
    res.status(500).json({ error: e });
  }
});

userRouter.post("/register", async (req, res) => {
  const { username, email, pass } = req.body;

  if (!username || !email || !pass) {
    return res.status(400).send({ error: "All fields are required" });
  }

  try {
    // Manual pre-check
    const existingUser = await UserModel.findOne({ 
      $or: [{ email }, { username }] 
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(400).send({ error: "Email already registered, please use another one" });
      }
      if (existingUser.username === username) {
        return res.status(400).send({ error: "Username already taken, please choose another one" });
      }
    }

    const hash = await bcrypt.hash(pass, 5);
    const user = new UserModel({ username, email, pass: hash });
    await user.save();

    res.status(201).send({ message: "User registered successfully!" });
  } catch (error) {
    console.log("Register error:", error);
    res.status(500).send({ error: error.message });
  }
});



userRouter.post("/login", async (req, res) => {
  const { username, pass } = req.body;
  try {
    const user = await UserModel.findOne({ username });
    console.log(user, "***************");
    if (user) {
      bcrypt.compare(pass, user.pass, (err, result) => {
        if (result) {
          let token = jwt.sign(
            { userID: user._id, username: user.username },
            process.env.secret
          );
          res.json({ msg: "Login Successful!!!", token });
        } else {
          res.status(400).json({ msg: "Invalid Credentials" });
        }
      });
    } else {
      res.status(400).json({ msg: "User does not exist" });
    }
  } catch (err) {
    res.json({ err: err.message });
  }
});

module.exports = {
  userRouter,
};
