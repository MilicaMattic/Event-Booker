import express from "express";
import eventService from "../services/eventService.js";

const router = express.Router();

router.get("/all", async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const { events, totalCount } =
      await eventService.getEventsWithPaginationAndCount(page, limit);

    res.json({
      events,
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
    });
  } catch (error) {
    console.error(
      "Greška na serveru prilikom dohvatanja događaja sa paginacijom:",
      error
    );
    res.status(500).json({
      message: "Greška na serveru prilikom dohvatanja događaja sa paginacijom.",
    });
  }
});

router.get("/most-reacted", async (req, res) => {
  try {
    const mostReactedEvents = await eventService.getMostReactedEvents();
    res.json(mostReactedEvents);
  } catch (error) {
    console.error(
      "Greška na serveru prilikom dohvatanja događaja sa najviše reakcija:",
      error
    );
    res.status(500).json({
      message:
        "Greška na serveru prilikom dohvatanja događaja sa najviše reakcija.",
    });
  }
});

router.get("/tag/:tagId", async (req, res) => {
  try {
    const { tagId } = req.params;

    // console.log("tag iz rute ", tagId);

    const events = await eventService.getEventsByTagId(tagId);
    res.json(events);
  } catch (error) {
    console.error(
      `Greška na serveru prilikom dohvatanja događaja za tag ${req.params}:`,
      error
    );
    res.status(500).json({
      message: "Greška na serveru prilikom dohvatanja događaja po tagu.",
    });
  }
});

router.get("/tag", async (req, res) => {
  try {
    const tag = await eventService.getAllTags();
    res.json(tag);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Greška na serveru prilikom dohvatanja tagova." });
  }
});

router.get("/", async (req, res) => {
  try {
    const events = await eventService.getAllEventsWithAuthorDetails();
    res.json(events);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Greška na serveru prilikom dohvatanja događaja." });
  }
});

router.get("/search", async (req, res) => {
  try {
    const searchTerm = req.query.term;

    const events = await eventService.searchEvents(searchTerm);

    res.json(events);
  } catch (error) {
    console.error("Greška na serveru prilikom pretrage događaja:", error);
    res
      .status(500)
      .json({ message: "Greška na serveru prilikom pretrage događaja." });
  }
});

router.get("/latest", async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const { events, totalCount } =
      await eventService.getLatestEventsWithPaginationAndCount(page, limit);

    res.json({
      events,
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
    });
  } catch (error) {
    console.error(
      "Greška na serveru prilikom dohvatanja najnovijih događaja:",
      error
    );
    res.status(500).json({
      message: "Greška na serveru prilikom dohvatanja najnovijih događaja.",
    });
  }
});

router.get("/most-visited", async (req, res) => {
  try {
    const mostVisitedEvents = await eventService.getMostVisitedEvents();
    res.json(mostVisitedEvents);
  } catch (error) {
    console.error(
      "Greška na serveru prilikom dohvatanja najposećenijih događaja:",
      error
    );
    res.status(500).json({
      message: "Greška na serveru prilikom dohvatanja najposećenijih događaja.",
    });
  }
});

router.get("/category/:categoryId", async (req, res) => {
  try {
    const { categoryId } = req.params;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const { events, totalCount } =
      await eventService.getEventsByCategoryIdWithPaginationAndCount(
        categoryId,
        page,
        limit
      );

    res.json({
      events,
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
    });
  } catch (error) {
    console.error(
      "Greška na serveru prilikom dohvatanja događaja za kategoriju:",
      error
    );
    res.status(500).json({
      message: "Greška na serveru prilikom dohvatanja događaja za kategoriju.",
    });
  }
});

/* router.get("/category/:categoryId", async (req, res) => {
  try {
    const { categoryId } = req.params;

    const events = await eventService.getEventsByCategoryId(categoryId);

    res.json(events);
  } catch (error) {
    console.error(
      "Greška na serveru prilikom dohvatanja događaja za kategoriju:",
      error
    );
    res.status(500).json({
      message: "Greška na serveru prilikom dohvatanja događaja za kategoriju.",
    });
  }
}); */

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const event = await eventService.getEventById(id);

    res.json(event);
  } catch (error) {
    if (error.statusCode === 404) {
      res.status(404).json({ message: error.message });
    } else {
      res
        .status(500)
        .json({ message: "Greška na serveru prilikom dohvatanja događaja." });
    }
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const eventData = req.body;

    if (Object.keys(eventData).length === 0) {
      return res
        .status(400)
        .json({ message: "Telo zahteva (body) ne sme biti prazno." });
    }

    const patchedEvent = await eventService.patchEventById(id, eventData);
    res.status(200).json(patchedEvent);
  } catch (error) {
    if (error.statusCode === 404) {
      res.status(404).json({ message: error.message });
    } else {
      res
        .status(500)
        .json({ message: "Greška na serveru prilikom ažuriranja događaja." });
    }
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await eventService.deleteEventById(id);

    // uspesno brisanje
    res.status(204).send();
  } catch (error) {
    if (error.statusCode === 404) {
      res.status(404).json({ message: error.message });
    } else {
      // za sve ostale greske
      res
        .status(500)
        .json({ message: "Greška na serveru prilikom brisanja događaja." });
    }
  }
});

router.post("/", async (req, res) => {
  try {
    const eventData = req.body;
    console.log("route: event data:", eventData);

    const newEvent = await eventService.createEvent(eventData);

    res.status(201).json(newEvent);
  } catch (error) {
    // Ako servis baci gresku
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    res
      .status(500)
      .json({ message: "Greška na serveru prilikom kreiranja događaja." });
  }
});

// Povecanje broja pregleda eventa
router.patch("/:id/view", async (req, res) => {
  try {
    const { id } = req.params;

    await eventService.incrementEventViews(id);

    res.status(200).json({ message: "Broj pregleda uspešno povećan." });
  } catch (error) {
    if (error.statusCode === 404) {
      res.status(404).json({ message: error.message });
    } else {
      console.error("Greška na serveru prilikom povećanja pregleda:", error);
      res.status(500).json({
        message: "Greška na serveru prilikom povećanja pregleda događaja.",
      });
    }
  }
});

router.get("/:id/similar", async (req, res) => {
  try {
    const { id } = req.params;

    const events = await eventService.getEventsBySameTag(id);

    res.json(events);
  } catch (error) {
    console.error(
      `Greška na serveru prilikom dohvatanja sličnih događaja za ID=${req.params.id}:`,
      error
    );
    res.status(500).json({
      message: "Greška na serveru prilikom dohvatanja sličnih događaja.",
    });
  }
});

export default router;
