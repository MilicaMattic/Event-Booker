import pool from "../db.js";

const getCommentsByEventId = async (eventId) => {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM comment WHERE event_id = ? ORDER BY created_at DESC",
      [eventId]
    );
    return rows;
  } catch (err) {
    console.error(
      `Greška prilikom dohvatanja komentara za event ID=${eventId}:`,
      err
    );
    throw err;
  }
};

const getCommentById = async (commentId) => {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM comment WHERE comment_id = ?",
      [commentId]
    );

    console.log("Dobijeni komentar:", rows[0]);
    return rows[0];
  } catch (err) {
    console.error(
      `Greška prilikom dohvatanja komentara sa ID=${commentId}:`,
      err
    );
    throw err;
  }
};

const createComment = async (commentData) => {
  const { author_name, comment_text, event_id } = commentData;
  try {
    const [result] = await pool.execute(
      "INSERT INTO comment (author_name, comment_text, event_id) VALUES (?, ?, ?)",
      [author_name, comment_text, event_id]
    );
    // Vracam ID novog reda
    return result.insertId;
  } catch (err) {
    console.error("Greška prilikom kreiranja komentara:", err);
    throw err;
  }
};

const patchCommentById = async (commentId, commentUpdateData) => {
  const fields = Object.keys(commentUpdateData);
  const values = Object.values(commentUpdateData);

  if (fields.length === 0) {
    return 0; // Nema sta da se ažurira
  }

  const setClause = fields.map((field) => `${field} = ?`).join(", ");

  const sql = `UPDATE comment SET ${setClause} WHERE comment_id = ?`;
  const queryParams = [...values, commentId];

  try {
    const [result] = await pool.execute(sql, queryParams);
    return result.affectedRows;
  } catch (err) {
    console.error(
      `Greška prilikom patch-ovanja komentara sa ID=${commentId}:`,
      err
    );
    throw err;
  }
};

const deleteCommentById = async (commentId) => {
  try {
    const [result] = await pool.execute(
      "DELETE FROM comment WHERE comment_id = ?",
      [commentId]
    );
    return result.affectedRows;
  } catch (err) {
    console.error(
      `Greška prilikom brisanja komentara sa ID=${commentId}:`,
      err
    );
    throw err;
  }
};

export default {
  getCommentsByEventId,
  getCommentById,
  createComment,
  patchCommentById,
  deleteCommentById,
};
