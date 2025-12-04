import axios from "axios";

/* ovaj fajl vam omogućava da:
Centralizujete API konfiguraciju
Automatski dodajete token za autentikaciju u svaki odlazni zahtev.[4]
Globalno rukujete greškama autorizacije i automatski odjavljujete korisnika ako mu je sesija istekla*/

const config = {
  baseURL: "http://localhost:3001/api",
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
};

const api = axios.create(config);

//izvrsava se pre api poziva
//a proveri da li u localStorage-u postoji authToken.[4]
// Ako postoji, dodaje ga u Authorization heder zahteva sa prefiksom Bearer.
// Ovo je standardni način za slanje JWT tokena serveru kako bi on mogao da verifikuje ko šalje zahtev i da li ima potrebne dozvole.
api.interceptors.request.use(
  (request) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      request.headers.Authorization = `Bearer ${token}`;
    }
    return request;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Ako je greška 401 (Neautorizovan pristup), korisnik mora ponovo da se uloguje.
    if (error.response && error.response.status === 401) {
      // Brišemo stari, nevažeći token
      localStorage.removeItem("authToken");
      // Preusmeravamo korisnika na login stranicu
      // Najbolja praksa je da se ovo ne radi direktno odavde (vidi objašnjenje ispod)
      // ali za jednostavnost, ovo je najbrže rešenje.
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
