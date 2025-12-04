// REPOSITORY KOMUNICIRA SA BAZOM !!!

import pool from "../db.js"; // Uvozimo konekcioni pool

const createRsvp = async (userId, eventId) => {
  try {
    const [result] = await pool.execute(
      "INSERT INTO rsvp (user_id, event_id) VALUES (?, ?)",
      [userId, eventId]
    );
    return result.insertId; // Vraća ID upravo nastale prijave
  } catch (err) {
    console.error("repository Greška prilikom kreiranja prijave:", err);
    throw err;
  }
};

const deleteRsvp = async (rsvpId) => {
  try {
    const [result] = await pool.execute("DELETE FROM rsvp WHERE id = ?", [
      rsvpId,
    ]);
    return result.affectedRows; // Vraća broj obrisanih redova
  } catch (err) {
    console.error(`Greška prilikom brisanja prijave sa ID=${rsvpId}:`, err);
    throw err;
  }
};

// Dohvata sve prijave za jedan događaj
const getRsvpsForEvent = async (eventId) => {
  try {
    const [rows] = await pool.execute(
      "SELECT r.id, r.user_id, u.email FROM rsvp r JOIN user u ON r.user_id = u.user_id WHERE r.event_id = ?",
      [eventId]
    );
    return rows;
  } catch (err) {
    console.error(
      `Greška prilikom dohvatanja prijava za događaj ID=${eventId}:`,
      err
    );
    throw err;
  }
};

// da li se korisnik već prijavio na događaj ??
const checkIfRsvped = async (userId, eventId) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id FROM rsvp WHERE user_id = ? AND event_id = ?",
      [userId, eventId]
    );
    return rows.length > 0; // Vraća true ako postoji prijava, inače false
  } catch (err) {
    console.error("Greška prilikom provere prijave:", err);
    throw err;
  }
};

export default {
  createRsvp,
  deleteRsvp,
  getRsvpsForEvent,
  checkIfRsvped,
};
