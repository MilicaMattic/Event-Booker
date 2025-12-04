// REPOSITORY KOMUNICIRA SA BAZOM
//my sql12

import pool from "../db.js";

const getAllEvents = async () => {
  try {
    const [rows] = await pool.execute("SELECT * FROM event");
    return rows;
  } catch (err) {
    console.error(
      "repository Greška prilikom dohvatanja događaja iz baze:",
      err
    );
    throw err;
  }
};

const getAllEventsWithAuthor = async () => {
  try {
    const query = `
     SELECT 
        e.*,
        u.fullName AS authorName
      FROM event e
      JOIN user u ON e.autor_id = u.user_id
      ORDER BY e.created_at DESC;
    `;
    const [rows] = await pool.execute(query);
    return rows;
  } catch (err) {
    console.error("Greška prilikom dohvatanja događaja sa autorima:", err);
    throw err;
  }
};

const getEventById = async (id) => {
  try {
    const [rows] = await pool.execute(
      `
      SELECT 
        e.*,
        u.fullName AS authorName,
        c.name AS categoryName
      FROM event e
      JOIN user u ON e.autor_id = u.user_id
      JOIN category c ON e.category_id = c.category_id
      WHERE e.event_id = ?;
    `,
      [id]
    );
    return rows[0];
  } catch (err) {
    console.error(
      `repository Greška prilikom dohvatanja događaja sa ID=${id}:`,
      err
    );
    throw err;
  }
};

const patchEventById = async (id, eventData) => {
  const fields = Object.keys(eventData);
  const values = Object.values(eventData);

  if (fields.length === 0) {
    return 0;
  }

  const setClause = fields.map((field) => `${field} = ?`).join(", ");

  const sql = `UPDATE event SET ${setClause} WHERE event_id = ?`;

  // Dodajem ID na kraj niza vrednosti za WHERE klauzulu
  const queryParams = [...values, id];

  try {
    const [result] = await pool.execute(sql, queryParams);
    return result.affectedRows;
  } catch (err) {
    console.error(
      `repository Greška prilikom patch-ovanja događaja sa ID=${id}:`,
      err
    );
    throw err;
  }
};

const deleteEventById = async (id) => {
  try {
    const [result] = await pool.execute(
      "DELETE FROM event WHERE event_id = ?",
      [id]
    );

    return result.affectedRows;
  } catch (err) {
    console.error(
      `repository Greška prilikom brisanja događaja  ID=${id}:`,
      err
    );
    throw err;
  }
};

const countEventsByCategoryId = async (categoryId) => {
  const sql = "SELECT COUNT(*) as eventCount FROM event WHERE category_id = ?";
  try {
    const [rows] = await pool.execute(sql, [categoryId]);

    return rows[0].eventCount;
  } catch (err) {
    console.error(
      `repository Greška prilikom brojanja događaja za kategoriju ID=${categoryId}:`,
      err
    );
    throw err;
  }
};

const createEvent = async (eventData) => {
  console.log("usao u repository");

  const {
    title,
    description,
    date_and_time,
    location,
    autor_id,
    tags,
    category_id,
    max_capacity,
  } = eventData;

  console.log("repository INSERT values:", eventData);

  const sql = `
    INSERT INTO event 
    (title, description, date_and_time, location, autor_id, tags, category_id, max_capacity) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  try {
    const [result] = await pool.execute(sql, [
      title,
      description,
      date_and_time,
      location,
      autor_id,
      tags,
      category_id,
      max_capacity,
    ]);
    return result;
  } catch (err) {
    console.error("repository Greška prilikom kreiranja događaja:", err);
    throw err;
  }
};
const getLatestEvents = async (limit, offset) => {
  const sql = `
    SELECT *
    FROM event
    WHERE created_at >= NOW() - INTERVAL 30 DAY
    ORDER BY number_of_visits DESC
    LIMIT ? OFFSET ?;
  `;
  try {
    const [rows] = await pool.execute(sql, [
      limit.toString(),
      offset.toString(),
    ]);
    return rows;
  } catch (err) {
    console.error(
      "repository Greška prilikom dohvatanja najnovijih događaja:",
      err
    );
    throw err;
  }
};

const getLatestEventCount = async () => {
  const sql = `
    SELECT COUNT(*) AS count
    FROM event
    WHERE created_at >= NOW() - INTERVAL 30 DAY;
  `;
  try {
    const [rows] = await pool.execute(sql);
    return rows[0].count;
  } catch (err) {
    console.error(
      "repository Greška prilikom dohvatanja broja najnovijih događaja:",
      err
    );
    throw err;
  }
};
const getMostVisitedEvents = async () => {
  const sql = `
    SELECT *
    FROM event
    ORDER BY number_of_visits DESC
    LIMIT 10
  `;
  try {
    const [rows] = await pool.execute(sql);
    return rows;
  } catch (err) {
    console.error(
      "repository Greška prilikom dohvatanja najposećenijih događaja:",
      err
    );
    throw err;
  }
};

const getEventsByCategoryId = async (categoryId, limit, offset) => {
  const sql = `
    SELECT
      e.event_id,
      e.title,
      e.description,
      e.date_and_time,
      e.location,
      e.autor_id,
      e.tags,
      e.max_capacity,
      e.created_at,
      c.name AS category_name,
      c.category_id
    FROM event AS e
    JOIN category AS c
      ON e.category_id = c.category_id
    WHERE e.category_id = ?
    LIMIT ? OFFSET ?;
  `;
  try {
    const [rows] = await pool.execute(sql, [
      categoryId,
      limit.toString(),
      offset.toString(),
    ]);
    return rows;
  } catch (err) {
    console.error(
      `repository Greška prilikom dohvatanja događaja za kategoriju ID=${categoryId}:`,
      err
    );
    throw err;
  }
};

const getEventCountByCategoryId = async (categoryId) => {
  const sql = `
    SELECT COUNT(*) AS count
    FROM event
    WHERE category_id = ?;
  `;
  try {
    const [rows] = await pool.execute(sql, [categoryId]);
    return rows[0].count;
  } catch (err) {
    console.error(
      `repository Greška prilikom brojanja događaja za kategoriju ID=${categoryId}:`,
      err
    );
    throw err;
  }
};
const searchEvents = async (searchTerm) => {
  const sql = `
   SELECT
  e.*,
  u.fullName AS authorName
FROM
  event e
JOIN
  user u ON e.autor_id = u.user_id
WHERE
  e.title LIKE CONCAT('%', ?, '%') OR
  e.description LIKE CONCAT('%', ?, '%')
  OR u.fullName LIKE CONCAT('%', ?, '%');
  `;
  try {
    const [rows] = await pool.execute(sql, [
      searchTerm,
      searchTerm,
      searchTerm,
    ]);
    return rows;
  } catch (err) {
    console.error(
      `repository Greška prilikom pretrage događaja za pojam "${searchTerm}":`,
      err
    );
    throw err;
  }
};

const incrementEventViews = async (id) => {
  try {
    const sql = `UPDATE event SET number_of_visits = number_of_visits + 1 WHERE event_id = ?`;
    const [result] = await pool.execute(sql, [id]);

    console.log("updatovan broj");

    return result.affectedRows;
  } catch (err) {
    console.error(`Greška prilikom povećanja pregleda za event ${id}:`, err);
    throw err;
  }
};

const getEventsByTagId = async (tagId) => {
  const sql = `
    SELECT
      e.event_id,
      e.title,
      e.description,
      e.date_and_time,
      e.location,
      e.autor_id,
      e.tags,
      e.max_capacity,
      e.created_at,
      u.fullName AS authorName,
      c.name AS categoryName,
      t.name AS tagName
    FROM
      event e
    JOIN
      event_tag et ON e.event_id = et.event_id
    JOIN
      user u ON e.autor_id = u.user_id
    JOIN
      category c ON e.category_id = c.category_id
    JOIN
      tag t ON et.tag_id = t.tag_id
    WHERE
      et.tag_id = ?
    ORDER BY e.created_at DESC;
  `;
  try {
    const [rows] = await pool.execute(sql, [tagId]);
    return rows;
  } catch (err) {
    console.error(
      `repository Greška prilikom dohvatanja događaja za tag ID=${tagId}:`,
      err
    );
    throw err;
  }
};

const getAllTags = async () => {
  const sql = "SELECT * FROM tag";
  try {
    const [rows] = await pool.execute(sql);
    return rows;
  } catch (err) {
    console.error("Greška prilikom dohvatanja tagova:", err);
    throw err;
  }
};

const getEventsBySameTag = async (id) => {
  try {
    const [rows] = await pool.execute(
      `
      SELECT 
    e.*,
    u.fullName AS authorName,
    GROUP_CONCAT(t.name) AS categories
FROM event_tag et1
JOIN event_tag et2 
    ON et1.tag_id = et2.tag_id
JOIN event e 
    ON e.event_id = et2.event_id
JOIN user u 
    ON e.autor_id = u.user_id
LEFT JOIN event_tag et3 
    ON e.event_id = et3.event_id
LEFT JOIN tag t 
    ON et3.tag_id = t.tag_id
WHERE et1.event_id = ?
  AND et2.event_id <> et1.event_id
GROUP BY e.event_id
LIMIT 3;

    `,
      [id]
    );
    return rows;
  } catch (err) {
    console.error(
      `repository Greška prilikom dohvatanja događaja sa ID=${id}:`,
      err
    );
    throw err;
  }
};
const getEventsWithPagination = async (limit, offset) => {
  console.log("limit i offset: ", limit, offset);

  const sql = `
    SELECT
      e.*,
      u.fullName AS authorName,
      c.name AS categoryName
    FROM event e
    JOIN user u ON e.autor_id = u.user_id
    JOIN category c ON e.category_id = c.category_id
    ORDER BY e.created_at DESC
    LIMIT ? OFFSET ?;
  `;
  try {
    const [rows] = await pool.execute(sql, [
      limit.toString(),
      offset.toString(),
    ]);
    return rows;
  } catch (err) {
    console.error(
      "repository Greška prilikom dohvatanja događaja sa paginacijom:",
      err
    );
    throw err;
  }
};

const getTotalEventCount = async () => {
  const sql = `
    SELECT COUNT(*) AS count FROM event;
  `;
  try {
    const [rows] = await pool.execute(sql);
    return rows[0].count;
  } catch (err) {
    console.error("repository Greška prilikom dohvatanja broja događaja:", err);
    throw err;
  }
};

const getMostReactedEvents = async () => {
  const sql = `
    SELECT e.event_id, e.title, e.description, 
       (e.likes + e.dislikes) as reactions
FROM event e
ORDER BY reactions DESC
LIMIT 3;
  `;
  try {
    const [rows] = await pool.execute(sql);
    return rows;
  } catch (err) {
    console.error(
      "repository Greška prilikom dohvatanja najviše reagovanih događaja:",
      err
    );
    throw err;
  }
};

export default {
  getAllEvents,
  getEventById,
  patchEventById,
  deleteEventById,
  countEventsByCategoryId,
  createEvent,
  getLatestEvents,
  getLatestEventCount,
  getMostVisitedEvents,
  getEventsByCategoryId,
  getEventCountByCategoryId,
  searchEvents,
  getAllEventsWithAuthor,
  incrementEventViews,
  getEventsByTagId,
  getAllTags,
  getEventsBySameTag,
  getTotalEventCount,
  getEventsWithPagination,
  getMostReactedEvents,
};
