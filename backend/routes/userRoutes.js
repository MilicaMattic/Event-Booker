import express from "express";
import userService from "../services/userService.js";

const router = express.Router();

// Pomocna DTO f-ja za uklanjanje lozinke pre slanja odgovora
const toUserDTO = (user) => {
  if (!user) return null;
  const { password, ...userDTO } = user;
  return userDTO;
};

router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { users, totalCount } = await userService.getAllUsers(page, limit);

    const usersDTO = users.map(toUserDTO);

    res.status(200).json({
      totalCount,
      users: usersDTO,
    });
  } catch (error) {
    console.error("Greška u ruteru prilikom dohvatanja korisnika:", error);
    res
      .status(500)
      .json({ message: "Greška na serveru prilikom dohvatanja korisnika." });
  }
});

router.post("/", async (req, res) => {
  try {
    const userData = req.body;

    if (Object.keys(userData).length === 0) {
      return res
        .status(400)
        .json({ message: "Telo zahteva ne sme biti prazno." });
    }

    const newUser = await userService.createUser(userData);
    res.status(201).json(toUserDTO(newUser));
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      console.error("Greška u ruteru prilikom kreiranja korisnika:", error);
      res
        .status(500)
        .json({ message: "Greška na serveru prilikom kreiranja korisnika." });
    }
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const user = await userService.getUserById(id);
    res.status(200).json(toUserDTO(user));
  } catch (error) {
    if (error.statusCode === 404) {
      res.status(404).json({ message: error.message });
    } else {
      console.error(
        `Greška u ruteru prilikom dohvatanja korisnika ${req.params.id}:`,
        error
      );
      res
        .status(500)
        .json({ message: "Greška na serveru prilikom dohvatanja korisnika." });
    }
  }
});

router.get("/email/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const user = await userService.getUserByEmail(email);
    res.status(200).json(toUserDTO(user));
  } catch (error) {
    if (error.statusCode === 404) {
      res.status(404).json({ message: error.message });
    } else {
      console.error(
        `by EMAIL Greška u ruteru prilikom dohvatanja korisnika ${req.params.id}:`,
        error
      );
      res
        .status(500)
        .json({ message: "Greška na serveru prilikom dohvatanja korisnika." });
    }
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const userData = req.body;

    if (Object.keys(userData).length === 0) {
      return res
        .status(400)
        .json({ message: "Telo zahteva (body) ne sme biti prazno." });
    }

    const patchedUser = await userService.patchUser(id, userData);
    res.status(200).json(toUserDTO(patchedUser));
  } catch (error) {
    if (error.statusCode === 404) {
      res.status(404).json({ message: error.message });
    } else {
      console.error(
        `Greška u ruteru prilikom ažuriranja korisnika ${req.params.id}:`,
        error
      );
      res
        .status(500)
        .json({ message: "Greška na serveru prilikom ažuriranja korisnika." });
    }
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await userService.deleteUser(id);
    res.status(204).send();
  } catch (error) {
    if (error.statusCode === 404) {
      res.status(404).json({ message: error.message });
    } else {
      console.error(
        `Greška u ruteru prilikom brisanja korisnika ${req.params.id}:`,
        error
      );
      res
        .status(500)
        .json({ message: "Greška na serveru prilikom brisanja korisnika." });
    }
  }
});

export default router;
