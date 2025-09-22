const express = require("express");
const { auth } = require("../middlewares/auth.middleware");
const { RecipesModel } = require("../model/recipes.model");

const recipeRouter = express.Router();

// All recipe routes require authentication
recipeRouter.use(auth);

// 📌 Get all recipes
recipeRouter.get("/", async (req, res) => {
  try {
    const recipes = await RecipesModel.find();
    res.status(200).json({ msg: "Success", recipes });
  } catch (error) {
    console.error("Error fetching recipes:", error);
    res.status(500).json({ error: "An error occurred while fetching recipes" });
  }
});

// 📌 Add a new recipe
recipeRouter.post("/", async (req, res) => {
  const {
    title,
    description,
    ingredients,
    steps,
    createdAt,
    username,
    userID,
  } = req.body;

  try {
    const recipe = new RecipesModel({
      title,
      description,
      ingredients,
      steps,
      createdAt,
      username,
      userID,
    });
    await recipe.save();
    res.status(201).json({ msg: "A new recipe has been added" });
  } catch (error) {
    console.error("Error saving recipe:", error);
    res.status(500).json({ msg: "Error saving recipe" });
  }
});

// 📌 Delete a recipe (only by owner)
recipeRouter.delete("/delete/:id", async (req, res) => {
  const ID = req.params.id;
  try {
    const recipe = await RecipesModel.findOne({ _id: ID });
    if (!recipe) return res.status(404).send("Recipe not found");

    if (recipe.userID === req.body.userID) {
      await RecipesModel.findByIdAndDelete(ID);
      res.status(200).send(`Recipe with id ${ID} is deleted`);
    } else {
      res.status(403).send("Not authorized");
    }
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).send(error);
  }
});

// 📌 Update a recipe (only by owner)
recipeRouter.patch("/edit/:id", async (req, res) => {
  const ID = req.params.id;
  const payload = req.body;

  try {
    const recipe = await RecipesModel.findOne({ _id: ID });
    if (!recipe) return res.status(404).send("Recipe not found");

    if (recipe.userID === req.body.userID) {
      await RecipesModel.findByIdAndUpdate(ID, payload);
      res.status(200).send(`Recipe with id ${ID} is updated successfully`);
    } else {
      res.status(403).send("Not authorized");
    }
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).send(error);
  }
});

module.exports = { recipeRouter };
