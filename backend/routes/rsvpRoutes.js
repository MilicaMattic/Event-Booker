// DEIFINISANJE PUTANJA API-JA

import express from "express";
import rsvpService from "../services/rsvpService.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { eventId, userId } = req.body;

    if (!eventId || !userId) {
      return res
        .status(400)
        .json({ message: "Nedostaju eventId i/ili userId." });
    }

    console.log("BODY:", req.body);

    const rsvp = await rsvpService.createRsvp(eventId, userId);

    res.json(rsvp);
  } catch (error) {
    console.error("RSVP error:", error);

    if (error.statusCode === 404) {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({
        message: "Greška na serveru prilikom pravljenja RSVP-a.",
      });
    }
  }
});

router.get("/", async (req, res) => {
  try {
    const { eventId } = req.body;

    if (!eventId) {
      // Ako ID događaja nije poslat u telu zahteva, vraćamo grešku.
      return res
        .status(400)
        .json({ message: "Nedostaje ID događaja u telu zahteva." });
    }

    const rsvps = await rsvpService.getRsvpsForEvent(eventId);

    // Vraćamo listu prijava za dati događaj.
    res.status(200).json(rsvps);
  } catch (error) {
    console.error("Greška prilikom dohvatanja RSVP-ova za događaj:", error);

    if (error.statusCode === 404) {
      res.status(404).json({ message: error.message });
    } else {
      res.status(500).json({
        message: "Greška na serveru prilikom dohvatanja RSVP-ova.",
      });
    }
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Nedostaje id RSVP-a." });
    }

    const deleted = await rsvpService.deleteRsvp(id);

    if (deleted === 0) {
      return res.status(404).json({ message: "RSVP nije pronađen." });
    }

    res.json({ message: "RSVP uspešno obrisan." });
  } catch (error) {
    console.error("RSVP delete error:", error);

    res.status(500).json({
      message: "Greška na serveru prilikom brisanja RSVP-a.",
    });
  }
});

export default router;
