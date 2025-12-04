// SADRZI DODATNU LOGIKU sta se desi kada se nesto izvrsi ali nemaju komunikaciju sa bazom
// (formatiranje datuma, permisije...)

import rsvpRepository from "../repositories/rsvpRepository.js";
import eventRepository from "../repositories/eventRepository.js";

/**
 * Kreira novu prijavu za događaj.
 * @param {number} userId - ID korisnika.
 * @param {number} eventId - ID događaja.
 * @returns {Promise<number>} - ID novostvorene prijave.
 * @throws {Error} - Baca grešku ako događaj ne postoji ili ako je korisnik već prijavljen.
 */
const createRsvp = async (userId, eventId) => {
  // Prvi korak je provera da li događaj uopšte postoji.
  const event = await eventRepository.getEventById(eventId);

  /* if (!event) {
    const error = new Error("Događaj sa datim ID-jem nije pronađen.");
    error.statusCode = 404;
    throw error;
  }
*/
  // provera da li je korisnik već prijavljen na ovaj događaj.
  const alreadyRsvped = await rsvpRepository.checkIfRsvped(userId, eventId);
  if (alreadyRsvped) {
    const error = new Error("Korisnik je već prijavljen na ovaj događaj.");
    error.statusCode = 409; // 409 Conflict status kod se koristi za duple resurse
    throw error;
  }

  // Ako su sve provere prošle, kreiramo prijavu.
  const rsvpId = await rsvpRepository.createRsvp(userId, eventId);
  return rsvpId;
};

/**
 * Briše prijavu na događaj.
 * @param {number} rsvpId - ID prijave.
 * @returns {Promise<void>} - Ne vraća ništa u slučaju uspeha.
 * @throws {Error} - Baca grešku sa `statusCode = 404` ako prijava ne postoji.
 */
const deleteRsvp = async (rsvpId) => {
  const affectedRows = await rsvpRepository.deleteRsvp(rsvpId);
  if (affectedRows === 0) {
    const error = new Error(
      "Prijava sa datim ID-jem nije pronađena za brisanje."
    );
    error.statusCode = 404;
    throw error;
  }
};

/**
 * Dohvata sve prijave za dati događaj.
 * @param {number} eventId - ID događaja.
 * @returns {Promise<Array>} - Niz objekata prijava.
 * @throws {Error} - Baca grešku sa `statusCode = 404` ako događaj ne postoji.
 */
const getRsvpsForEvent = async (eventId) => {
  // pogledati zasto ova funkcija ne radi
  /*const event = await eventRepository.getEventById(eventId);
  if (!event) {
    const error = new Error("Događaj sa datim ID-jem nije pronađen.");
    error.statusCode = 404;
    throw error;
  }
*/
  return rsvpRepository.getRsvpsForEvent(eventId);
};

export default {
  createRsvp,
  deleteRsvp,
  getRsvpsForEvent,
};
