import commentRepository from "../repositories/commentRepository.js";
import eventRepository from "../repositories/eventRepository.js";

const getCommentsForEvent = async (eventId) => {
  const event = await eventRepository.getEventById(eventId);
  if (!event) {
    const error = new Error("Događaj sa datim ID-jem nije pronadjen.");
    error.statusCode = 404;
    throw error;
  }

  const comments = await commentRepository.getCommentsByEventId(eventId);
  return comments;
};

const addCommentToEvent = async (commentData) => {
  const { author_name, comment_text, event_id } = commentData;

  if (
    !author_name ||
    !author_name.trim() ||
    !comment_text ||
    !comment_text.trim() ||
    !event_id
  ) {
    const error = new Error(
      "Polja 'author_name', 'comment_text' i 'event_id' su obavezna i ne smeju biti prazna."
    );
    error.statusCode = 400;
    throw error;
  }

  const event = await eventRepository.getEventById(event_id);
  if (!event) {
    const error = new Error(
      "Ne možete dodati komentar na događaj koji ne postoji."
    );
    error.statusCode = 404;
    throw error;
  }

  const newCommentId = await commentRepository.createComment({
    author_name,
    comment_text,
    event_id: event_id,
  });

  return commentRepository.getCommentById(newCommentId);
};

const patchComment = async (commentId, commentUpdateData) => {
  const affectedRows = await commentRepository.patchCommentById(
    commentId,
    commentUpdateData
  );

  if (affectedRows === 0) {
    // Proveravam da li kom postoji
    const commentExists = await commentRepository.getCommentById(commentId);
    if (!commentExists) {
      const error = new Error(
        "Komentar sa datim ID-jem nije pronadjen za ažuriranje."
      );
      error.statusCode = 404;
      throw error;
    }
    // ako se nista nije promenilo, vracamo isto stanje
  }

  // svezi podaci
  return commentRepository.getCommentById(commentId);
};

const deleteComment = async (commentId) => {
  const affectedRows = await commentRepository.deleteCommentById(commentId);

  if (affectedRows === 0) {
    const error = new Error(
      "Komentar sa datim ID-jem nije pronadjen za brisanje."
    );
    error.statusCode = 404;
    throw error;
  }
};

export default {
  getCommentsForEvent,
  addCommentToEvent,
  patchComment,
  deleteComment,
};
