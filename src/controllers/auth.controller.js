import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import {
  registerValidator,
  loginValidator,
} from "../validator/user.validator.js";

export const register = async (req, res) => {
  const { error } = registerValidator.validate(req.body, { abortEarly: false });
  if (error) {
    return res
      .status(400)
      .json({ errors: error.details.map((err) => err.message) });
  }

  const { name, email, password, role } = req.body;
  console.log(req.body);

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    if (role === "admin") {
      const cookieToken = req.cookies.token;
      if (!cookieToken) {
        return res
          .status(401)
          .json({ message: "Only superAdmin can create an admin" });
      }

      let decoded;
      try {
        decoded = jwt.verify(cookieToken, process.env.JWT_SECRET);
      } catch (err) {
        return res.status(401).json({ message: "Invalid token" });
      }

      const requestingUser = await User.findById(decoded.id);
      if (!requestingUser || requestingUser.role !== "superAdmin") {
        return res
          .status(401)
          .json({ message: "Only superAdmin can create an admin" });
      }
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role,
    });

    await newUser.save();

    const newToken = jwt.sign(
      { id: newUser._id, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", newToken, { httpOnly: true });

    res.status(201).json({
      message: "User registered successfully",
      user: { name: newUser.name, email: newUser.email, role: newUser.role },
      token: newToken,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong");
  }
};

export const login = async (req, res) => {
  const { error } = loginValidator.validate(req.body, { abortEarly: false });
  if (error) {
    return res
      .status(400)
      .json({ errors: error.details.map((err) => err.message) });
  }

  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
      path: "/",
    });
    return res.redirect("/");
  } catch (error) {
    console.log(error);
    res.status(500).send("something wents wrong");
  }
};
