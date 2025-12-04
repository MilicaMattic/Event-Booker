import pool from "../db.js";

const getAllCategories = async () => {
  try {
    const [rows] = await pool.execute("SELECT * FROM category");
    return rows;
  } catch (err) {
    console.error("Greška prilikom dohvatanja svih kategorija:", err);
    throw err;
  }
};

const getCategoryById = async (categoryId) => {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM category WHERE category_id = ?",
      [categoryId]
    );

    //  console.log("Dobijena kategorija:", rows[0]);

    return rows[0];
  } catch (err) {
    console.error(
      `Greška prilikom dohvatanja kategorije sa ID=${categoryId}:`,
      err
    );
    throw err;
  }
};

const createCategory = async (categoryData) => {
  const { name, description } = categoryData;
  const sql = "INSERT INTO category (name, description) VALUES (?, ?)";

  try {
    const [result] = await pool.execute(sql, [name, description]);
    return result.insertId;
  } catch (err) {
    console.error("Greška prilikom kreiranja kategorije:", err);
    throw err;
  }
};

const patchCategoryById = async (categoryId, categoryUpdateData) => {
  const fields = Object.keys(categoryUpdateData);
  const values = Object.values(categoryUpdateData);

  if (fields.length === 0) {
    return 0;
  }

  // Dinamicko kreiranje
  const setClause = fields.map((field) => `${field} = ?`).join(", ");

  const sql = `UPDATE category SET ${setClause} WHERE category_id = ?`;
  const queryParams = [...values, categoryId];

  try {
    const [result] = await pool.execute(sql, queryParams);
    return result.affectedRows;
  } catch (err) {
    console.error(
      `Greška prilikom patch-ovanja kategorije sa ID=${categoryId}:`,
      err
    );
    throw err;
  }
};

const getCategoryByName = async (name) => {
  const sql = "SELECT * FROM category WHERE LOWER(name) = LOWER(?)";

  try {
    const [rows] = await pool.execute(sql, [name]);

    return rows[0];
  } catch (err) {
    console.error(
      `Greška prilikom dohvatanja kategorije sa imenom "${name}":`,
      err
    );
    throw err;
  }
};

const deleteCategoryById = async (categoryId) => {
  const sql = "DELETE FROM category WHERE category_id = ?";

  try {
    const [result] = await pool.execute(sql, [categoryId]);
    return result.affectedRows;
  } catch (err) {
    console.error(
      `Greška prilikom brisanja kategorije sa ID=${categoryId}:`,
      err
    );
    throw err;
  }
};

export default {
  getAllCategories,
  createCategory,
  getCategoryByName,
  patchCategoryById,
  deleteCategoryById,
  getCategoryById,
};
