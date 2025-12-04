import eventRepository from "../repositories/eventRepository.js";

const getAllEvents = async () => {
  const events = await eventRepository.getAllEvents();
  return events;
};
const getMostReactedEvents = async () => {
  try {
    const events = await eventRepository.getMostReactedEvents();
    return events;
  } catch (err) {
    console.error(
      "service: Greška prilikom dohvatanja događaja sa najvise reakcije.",
      err
    );
    throw err;
  }
};

const getAllEventsWithAuthorDetails = async () => {
  try {
    const events = await eventRepository.getAllEventsWithAuthor();
    return events;
  } catch (err) {
    console.error(
      "service: Greška prilikom dohvatanja događaja sa autorima.",
      err
    );
    throw err;
  }
};

const getEventsByTagId = async (tagId) => {
  try {
    const events = await eventRepository.getEventsByTagId(tagId);
    return events;
  } catch (err) {
    console.error(
      "service: Greška prilikom dohvatanja događaja za odr tag.",
      err
    );
    throw err;
  }
};

const getEventById = async (id) => {
  const event = await eventRepository.getEventById(id);

  if (!event) {
    const error = new Error("service Dogadjaj sa datim ID-jem nije pronadjen.");
    error.statusCode = 404;
    throw error;
  }

  return event;
};

const patchEventById = async (id, eventData) => {
  const affectedRows = await eventRepository.patchEventById(id, eventData);

  if (affectedRows === 0) {
    // provera da li dogadjaj postoji
    const eventExists = await eventRepository.getEventById(id);
    if (!eventExists) {
      const error = new Error(
        "service Dogadjaj sa datim ID-jem nije pronadjen za ažuriranje."
      );
      error.statusCode = 404;
      throw error;
    }
    // Ako postoji, ali se ništa nije promenilo (poslati su isti podaci)
    // samo ga vratimo.
  }

  // Vracam sveze podatke nakon izmene
  return eventRepository.getEventById(id);
};

const deleteEventById = async (id) => {
  //vraca broj obrisanih redova
  const affectedRows = await eventRepository.deleteEventById(id);

  // Ako je affectedRows 0,  dog nije pronađen
  if (affectedRows === 0) {
    const error = new Error(
      "service Dogadjaj sa datim ID-jem nije pronadjen za brisanje."
    );
    error.statusCode = 404;
    throw error;
  }

  // ne vraca nista u slucaju uspesnog brisanja
};

const createEvent = async (eventData) => {
  console.log("event data koji sam dobila u servisu:", eventData);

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

  if (!title || !title.trim()) {
    const error = new Error(" Polje 'title' je obavezno i ne sme biti prazno.");
    error.statusCode = 400;
    throw error;
  }

  if (!description) {
    const error = new Error("Polje 'description' je obavezno.");
    error.statusCode = 400;
    throw error;
  }

  if (!date_and_time) {
    const error = new Error("Polje 'date_and_time' je obavezno.");
    error.statusCode = 400;
    throw error;
  }

  if (!location) {
    const error = new Error("Polje 'location' je obavezno.");
    error.statusCode = 400;
    throw error;
  }

  if (!category_id) {
    const error = new Error("Polje 'category_id' je obavezno.");
    error.statusCode = 400;
    throw error;
  }

  const newEvent = await eventRepository.createEvent(eventData);

  console.log("vracanje : ", newEvent);

  return getEventById(newEvent.insertId);
};

const getLatestEventsWithPaginationAndCount = async (page, limit) => {
  try {
    const offset = (page - 1) * limit;

    const [events, totalCount] = await Promise.all([
      eventRepository.getLatestEvents(limit, offset),
      eventRepository.getLatestEventCount(),
    ]);

    return { events, totalCount };
  } catch (err) {
    console.error(
      "service: Greška prilikom dohvatanja najnovijih događaja sa paginacijom.",
      err
    );
    throw err;
  }
};

const getMostVisitedEvents = async () => {
  try {
    const mostVisitedEvents = await eventRepository.getMostVisitedEvents();
    return mostVisitedEvents;
  } catch (err) {
    console.error(
      "service Greška prilikom dohvatanja najposećenijih događaja:",
      err
    );
    throw err;
  }
};

const getEventsByCategoryIdWithPaginationAndCount = async (
  categoryId,
  page,
  limit
) => {
  try {
    const offset = (page - 1) * limit;

    const [events, totalCount] = await Promise.all([
      eventRepository.getEventsByCategoryId(categoryId, limit, offset),
      eventRepository.getEventCountByCategoryId(categoryId),
    ]);

    return { events, totalCount };
  } catch (err) {
    console.error(
      "service: Greška prilikom dohvatanja događaja po kategoriji sa paginacijom.",
      err
    );
    throw err;
  }
};

const searchEvents = async (searchTerm) => {
  if (
    !searchTerm ||
    typeof searchTerm !== "string" ||
    searchTerm.trim() === ""
  ) {
    return [];
  }

  const events = await eventRepository.searchEvents(searchTerm);
  return events;
};

const incrementEventViews = async (id) => {
  try {
    const updated = await eventRepository.incrementEventViews(id);

    if (updated === 0) {
      const error = new Error("Dogadjaj nije pronađen za uvećanje pregleda.");
      error.statusCode = 404;
      throw error;
    }

    return true;
  } catch (err) {
    console.error(
      `service Greška prilikom uvećanja pregleda događaja ID=${id}:`,
      err
    );
    throw err;
  }
};

const getAllTags = async () => {
  const tags = await eventRepository.getAllTags();
  return tags;
};

const getEventsBySameTag = async (id) => {
  try {
    return await eventRepository.getEventsBySameTag(id);
  } catch (err) {
    console.error(
      `service Greška prilikom dohvatanja događaja sa istim tagom za ID=${id}:`,
      err
    );
    throw err;
  }
};

const getEventsWithPaginationAndCount = async (page, limit) => {
  try {
    console.log("Stranica:", page);
    console.log("Limit:", limit);
    const offset = (page - 1) * limit;
    console.log("Offset:", offset);

    const [events, totalCount] = await Promise.all([
      eventRepository.getEventsWithPagination(limit, offset),
      eventRepository.getTotalEventCount(),
    ]);

    console.log("events", [events, totalCount]);

    return { events, totalCount };
  } catch (err) {
    console.error(
      "service: Greška prilikom dohvatanja događaja sa paginacijom.",
      err
    );
    throw err;
  }
};

export default {
  getAllEvents,
  getMostReactedEvents,

  getAllEventsWithAuthorDetails,
  getEventById,
  patchEventById,
  deleteEventById,
  createEvent,
  getLatestEventsWithPaginationAndCount,

  getMostVisitedEvents,
  getEventsByCategoryIdWithPaginationAndCount,
  searchEvents,
  incrementEventViews,
  getEventsByTagId,
  getAllTags,
  getEventsBySameTag,
  getEventsWithPaginationAndCount,
};
