import express from "express";
import commentService from "../services/commentService.js";

const router = express.Router();

router.get("/:eventId", async (req, res) => {
  try {
    const { eventId } = req.params;
    const comments = await commentService.getCommentsForEvent(eventId);

    res.status(200).json(comments);
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      console.error("Greška prilikom dohvatanja komentara za event:", error);
      res.status(500).json({
        message: "Greška na serveru prilikom dohvatanja komentara za event.",
      });
    }
  }
});

router.post("/", async (req, res) => {
  try {
    const commentData = req.body;

    // Validacija da li je telo zahteva prazno
    if (
      !commentData.author_name ||
      !commentData.comment_text ||
      !commentData.event_id
    ) {
      return res.status(400).json({
        message:
          "Polja 'author_name' i 'comment_text'  i event_id su obavezna.",
      });
    }

    const newComment = await commentService.addCommentToEvent(commentData);

    // Status 201 Created - uspesno kreiranje
    res.status(201).json(newComment);
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res
        .status(500)
        .json({ message: "Greška na serveru prilikom kreiranja komentara." });
    }
  }
});

router.patch("/:commentId", async (req, res) => {
  try {
    const { commentId } = req.params;
    const commentUpdateData = req.body;

    // Validacija da body nije prazan
    if (Object.keys(commentUpdateData).length === 0) {
      return res
        .status(400)
        .json({ message: "Telo zahteva (body) ne sme biti prazno." });
    }

    const patchedComment = await commentService.patchComment(
      commentId,
      commentUpdateData
    );
    res.status(200).json(patchedComment);
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res
        .status(500)
        .json({ message: "Greška na serveru prilikom ažuriranja komentara." });
    }
  }
});

router.delete("/:commentId", async (req, res) => {
  try {
    const { commentId } = req.params;
    await commentService.deleteComment(commentId);

    //uspesno brisanje
    res.status(204).send();
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res
        .status(500)
        .json({ message: "Greška na serveru prilikom brisanja komentara." });
    }
  }
});

export default router;
