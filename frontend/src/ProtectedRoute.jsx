import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { checkAuth } from "./api"; 

const ProtectedRoute = ({ children }) => {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    // Call the backend to verify if the user is logged in
    checkAuth()
      .then(() => setAuthenticated(true))
      .catch(() => setAuthenticated(false))
      .finally(() => setAuthChecked(true));
  }, []);

  if (!authChecked) return <div>WAIT</div>;

  // If authenticated, show protected content; otherwise, redirect to login
  return authenticated ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
