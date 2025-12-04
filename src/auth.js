const TOKEN_KEY = "authToken";
const USER_KEY = "currentUser";

export const login = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  console.log("auth.js,  Login f-ja,  localStorage.user:", localStorage.user);
};

export const getCurrentUser = () => {
  console.log("get current user f-ja");

  try {
    const userString = localStorage.getItem(USER_KEY);
    console.log("user string localStorage", userString);

    return userString ? JSON.parse(userString) : null;
  } catch (error) {
    console.error("Greška pri čitanju korisničkih podataka:", error);
    return null;
  }
};

export const isAuthenticated = () => {
  const token = localStorage.getItem("authToken");
  if (!token) return false;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;

    const payload = JSON.parse(atob(parts[1]));

    if (!payload.exp) return false;

    return Date.now() < payload.exp * 1000; //Ako je trenutni trenutak manji od isteka → token je jos uvek validan
  } catch (error) {
    console.error("Greška pri dekodiranju auth tokena:", error);
    return false;
  }
};

export const logout = (navigate) => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  navigate("/login");
};
