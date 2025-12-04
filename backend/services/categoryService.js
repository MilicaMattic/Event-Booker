import categoryRepository from "../repositories/categoryRepository.js";
import eventRepository from "../repositories/eventRepository.js";

const getAllCategories = async () => {
  return categoryRepository.getAllCategories();
};

const getCategoryById = async (categoryId) => {
  const category = await categoryRepository.getCategoryById(categoryId);
  if (!category) {
    const error = new Error("Kategorija sa datim ID-jem nije pronađena.");
    error.statusCode = 404;
    throw error;
  }
  return category;
};

const createCategory = async (categoryData) => {
  const { name, description } = categoryData;

  // Validacija: Proverava polje ime
  if (!name || !name.trim()) {
    const error = new Error("Polje 'name' je obavezno i ne sme biti prazno.");
    error.statusCode = 400;
    throw error;
  }

  const existingCategory = await categoryRepository.getCategoryByName(
    name.trim()
  );

  if (existingCategory) {
    // 409 Conflict
    const error = new Error("Kategorija sa datim nazivom već postoji.");
    error.statusCode = 409;
    throw error;
  }

  const newCategoryId = await categoryRepository.createCategory({
    name: name.trim(),
    description,
  });

  return getCategoryById(newCategoryId);
};

const patchCategory = async (categoryId, categoryUpdateData) => {
  await getCategoryById(categoryId);

  await categoryRepository.patchCategoryById(categoryId, categoryUpdateData);

  return getCategoryById(categoryId);
};

const deleteCategory = async (categoryId) => {
  const eventCount = await eventRepository.countEventsByCategoryId(categoryId);

  if (eventCount > 0) {
    const error = new Error(
      `Nije moguće obrisati kategoriju se nalazi u ${eventCount} dogadjaja.`
    );
    error.statusCode = 409;
    throw error;
  }

  const affectedRows = await categoryRepository.deleteCategoryById(categoryId);

  if (affectedRows === 0) {
    const error = new Error(
      "Kategorija sa datim ID-jem nije pronađena za brisanje."
    );
    error.statusCode = 404;
    throw error;
  }
};

export default {
  getAllCategories,
  getCategoryById,
  createCategory,
  patchCategory,
  deleteCategory,
};
