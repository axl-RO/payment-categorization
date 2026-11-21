import Category from "../models/Category.js";

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      userId: req.user.id,
    });

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const createCategory = async (req, res) => {
  try {
    const { name, color, icon } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    const newCategory = await Category.create({
      name: name.trim(),
      color,
      icon,
      userId: req.user.id,
    });

    return res.status(201).json({
      success: true,
      category: newCategory,
    });

  } catch (error) {
    console.error("Create category error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Category already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

