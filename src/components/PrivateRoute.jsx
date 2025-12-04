import { Navigate, useLocation } from "react-router-dom";
import { isAuthenticated } from "../auth";

const PrivateRoute = ({ children }) => {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />; // lokacija cuva stanicu gde je neulogovani korisnik pokusao da udje, pa nakon sto se bude ulogovao poslace ga tamo gde je hteo
  }

  return children;
};

export default PrivateRoute;
