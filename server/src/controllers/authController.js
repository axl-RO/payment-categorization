import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All feilds are required",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already Exists",
      });
    }

    const hashedPass = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPass,
    });

    const token = generateToken(user._id, toString());

    res.cookie("token", token, cookieOptions);

    res.status(201).json({
      success: true,
      message: "Registration Sucessfull",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Registration Unsuccessfull", error);

    res.status(500).json({
      message: error.messaage,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        messaage: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id.toString());

    res.cookie("token", token, cookieOptions);

    res.status(200).json({
      success: true,
      message: "Login Succcessfull",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.messaage,
    });
  }
};

export const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: lax,
    path: "/"
  })

  return res.status(200).json({
    success: true,
    message: "Logged out successfully"
  })
}

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password")

    if(!user){
      return res.status(404).json({
        success: false,
        message: "User not found"
      })
    }

    return res.status(200).json({
        success: true,
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        }
    })
  }catch(error){
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve user"
    })
  }
}