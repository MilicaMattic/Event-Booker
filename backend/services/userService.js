import userRepository from "../repositories/userRepository.js";
import bcrypt from "bcrypt";

const getAllUsers = async (page, limit) => {
  try {
    const offset = (page - 1) * limit;

    const totalCount = await userRepository.getTotalUsersCount();

    const users = await userRepository.getAllUsers(limit, offset);

    return {
      users,
      totalCount,
    };
  } catch (err) {
    console.error("Greška prilikom dohvatanja svih korisnika:", err);
    throw err;
  }
};

const getUserById = async (userId) => {
  const user = await userRepository.getUserById(userId);
  if (!user) {
    const error = new Error("Korisnik sa datim ID-jem nije pronađen.");
    error.statusCode = 404;
    throw error;
  }
  return user;
};

const getUserByEmail = async (email) => {
  const user = await userRepository.getUserByEmail(email);

  if (!user) {
    const error = new Error("Korisnik sa datom email adresom nije pronađen.");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

const createUser = async (userData) => {
  const {
    email,
    password,
    fullName,
    role = "student",
    isActive = true,
  } = userData;

  if (!email || !email.trim() || !password || !fullName || !fullName.trim()) {
    const error = new Error(
      "Polja 'email', 'password' i 'fullName' su obavezna."
    );
    error.statusCode = 400;
    throw error;
  }

  const existingUser = await userRepository.getUserByEmail(email.trim());
  if (existingUser) {
    const error = new Error("Korisnik sa datom email adresom već postoji.");
    error.statusCode = 409; // Conflict
    throw error;
  }

  // Hesiranje lozinke
  const saltRounds = 10; // Standardna vrednost za "cenu" hesiranja
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  // Kreiranje korisnika u bazi
  const newUserId = await userRepository.createUser({
    email: email.trim(),
    fullName: fullName.trim(),
    password: hashedPassword,
    role,
    isActive,
  });

  return getUserById(newUserId);
};

const patchUser = async (userId, userUpdateData) => {
  await getUserById(userId);

  if (userUpdateData.password) {
    const saltRounds = 10;
    userUpdateData.password = await bcrypt.hash(
      userUpdateData.password,
      saltRounds
    );
  }

  await userRepository.patchUserById(userId, userUpdateData);

  return getUserById(userId);
};

const deleteUser = async (userId) => {
  const affectedRows = await userRepository.deleteUserById(userId);

  if (affectedRows === 0) {
    const error = new Error(
      "Korisnik sa datim ID-jem nije pronađen za brisanje."
    );
    error.statusCode = 404;
    throw error;
  }
};

export default {
  getAllUsers,
  getUserById,
  getUserByEmail,
  createUser,
  patchUser,
  deleteUser,
};
