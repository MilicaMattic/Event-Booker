import express from "express";
import categoryService from "../services/categoryService.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const categories = await categoryService.getAllCategories();
    res.status(200).json(categories);
  } catch (error) {
    console.error("Greška u ruteru prilikom dohvatanja kategorija:", error);
    res
      .status(500)
      .json({ message: "Greška na serveru prilikom dohvatanja kategorija." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const category = await categoryService.getCategoryById(id);
    res.status(200).json(category);
  } catch (error) {
    if (error.statusCode === 404) {
      res.status(404).json({ message: error.message });
    } else {
      console.error(
        `Greška u ruteru prilikom dohvatanja kategorije ${req.params.id}:`,
        error
      );
      res
        .status(500)
        .json({ message: "Greška na serveru prilikom dohvatanja kategorije." });
    }
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const categoryData = req.body;

    // Validacija: prov da li je telo zahteva prazno
    if (Object.keys(categoryData).length === 0) {
      return res
        .status(400)
        .json({ message: "Telo zahteva (body) ne sme biti prazno." });
    }

    const patchedCategory = await categoryService.patchCategory(
      id,
      categoryData
    );
    res.status(200).json(patchedCategory);
  } catch (error) {
    if (error.statusCode === 404) {
      res.status(404).json({ message: error.message });
    } else {
      console.error(
        `Greška u ruteru prilikom ažuriranja kategorije ${req.params.id}:`,
        error
      );
      res
        .status(500)
        .json({ message: "Greška na serveru prilikom ažuriranja kategorije." });
    }
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await categoryService.deleteCategory(id);

    res.status(204).send();
  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({ message: error.message });
    }
    if (error.statusCode === 409) {
      return res.status(409).json({ message: error.message });
    }
    console.error(
      `Greška u ruteru prilikom brisanja kategorije ${req.params.id}:`,
      error
    );
    res
      .status(500)
      .json({ message: "Greška na serveru prilikom brisanja kategorije." });
  }
});

router.post("/", async (req, res) => {
  try {
    const categoryData = req.body;

    if (Object.keys(categoryData).length === 0) {
      return res
        .status(400)
        .json({ message: "Telo zahteva ne sme biti prazno." });
    }

    const newCategory = await categoryService.createCategory(categoryData);
    res.status(201).json(newCategory);
  } catch (error) {
    if (error.statusCode === 400) {
      // Greska u podacima
      return res.status(400).json({ message: error.message });
    }

    if (error.statusCode === 409) {
      // duplikat
      return res.status(409).json({ message: error.message });
    }

    console.error(
      "Neočekivana greška u ruteru prilikom kreiranja kategorije:",
      error
    );
    res
      .status(500)
      .json({ message: "Došlo je do neočekivane greške na serveru." });
  }
});

export default router;
