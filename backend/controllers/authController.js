import userRepository from "../repositories/userRepository.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const login = async (req, res, next) => {
  const { email, password } = req.body; // prosledjeno sa fronta iz forme

  if (!email || !password) {
    console.log("authcontroller : Email ili lozinka nisu uneti.");
    const error = new Error("Email i lozinka su obavezni.");
    error.statusCode = 400;
    return next(error);
  }

  // Provera da li user postoji i da li je aktivan
  try {
    const user = await userRepository.getUserByEmail(email);
    console.log(
      ` Provera ${user ? "Korisnik pronađen" : "Korisnik nije pronađen"}`
    );

    if (user.isActive !== 1) {
      const error = new Error(
        "Vaš nalog je deaktiviran. Molimo kontaktirajte administratora."
      );
      error.statusCode = 403; // 403 Forbidden
      return next(error);
    } else {
      console.log("aktivan user");
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!user || !isPasswordCorrect) {
      const error = new Error("Korisnik ne postoji ili je lozinka neispravna");
      error.statusCode = 401; // Unauthorized
      return next(error);
    }
    // Korisnik je uspesno autentifikovan

    // pravim JWT - svaki login ima svoj token - identifikacija korisnika, zapisano u localStorage
    const payload = {
      sub: user.user_id,
      email: user.email,
      role: user.role,
    };

    //  Potpisujemo token sa tajnim kljucem iz .env fajla
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    console.log(
      `Login uspešan: userId=${user.user_id}, email=${user.email}, role=${user.role}`
    );

    res.status(200).json({
      message: "Uspešna prijava!",
      token,
      user: {
        id: user.user_id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

export default {
  login,
};
