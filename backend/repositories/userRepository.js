import pool from "../db.js";

const getTotalUsersCount = async () => {
  const sql = "SELECT COUNT(*) AS total FROM user";
  try {
    const [rows] = await pool.execute(sql);
    return rows[0].total;
  } catch (err) {
    console.error("Greška prilikom brojanja korisnika:", err);
    throw err;
  }
};

const getAllUsers = async (limit, offset) => {
  const sql = "SELECT * FROM user ORDER BY fullName ASC LIMIT ? OFFSET ?";
  try {
    const [rows] = await pool.execute(sql, [
      limit.toString(),
      offset.toString(),
    ]);
    return rows;
  } catch (err) {
    console.error("Greška prilikom dohvatanja korisnika sa paginacijom:", err);
    throw err;
  }
};

const getUserById = async (userId) => {
  const sql = "SELECT * FROM user WHERE user_id = ?";
  try {
    const [rows] = await pool.execute(sql, [userId]);
    return rows[0];
  } catch (err) {
    console.error(`Greška prilikom dohvatanja korisnika sa ID=${userId}:`, err);
    throw err;
  }
};

const getUserByEmail = async (email) => {
  const sql = "SELECT * FROM user WHERE email = ?";
  try {
    const [rows] = await pool.execute(sql, [email]);
    return rows[0];
  } catch (err) {
    console.error(
      `Greška prilikom dohvatanja korisnika sa emailom ${email}:`,
      err
    );
    throw err;
  }
};

const createUser = async (userData) => {
  const { email, isActive, role, fullName, password } = userData;
  const sql =
    "INSERT INTO user (email, isActive, role, fullName, password) VALUES (?, ?, ?, ?, ?)";
  try {
    const [result] = await pool.execute(sql, [
      email,
      isActive,
      role,
      fullName,
      password,
    ]);
    return result.insertId;
  } catch (err) {
    console.error("Greška prilikom kreiranja korisnika:", err);
    throw err;
  }
};

const patchUserById = async (userId, userUpdateData) => {
  const fields = Object.keys(userUpdateData);
  const values = Object.values(userUpdateData);

  if (fields.length === 0) {
    return 0;
  }

  const setClause = fields.map((field) => `${field} = ?`).join(", ");
  const sql = `UPDATE user SET ${setClause} WHERE user_id = ?`;
  const queryParams = [...values, userId];

  try {
    const [result] = await pool.execute(sql, queryParams);
    return result.affectedRows;
  } catch (err) {
    console.error(
      `Greška prilikom patch-ovanja korisnika sa ID=${userId}:`,
      err
    );
    throw err;
  }
};

const deleteUserById = async (userId) => {
  const sql = "DELETE FROM user WHERE user_id = ?";
  try {
    const [result] = await pool.execute(sql, [userId]);
    return result.affectedRows;
  } catch (err) {
    console.error(`Greška prilikom brisanja korisnika sa ID=${userId}:`, err);
    throw err;
  }
};

export default {
  getAllUsers,
  getTotalUsersCount,
  getUserById,
  getUserByEmail, // za logovanje
  createUser,
  patchUserById,
  deleteUserById,
};
