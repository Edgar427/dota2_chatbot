// This file sets up all the routes for the application, which includes the chatbot, the login and admin panel
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

//Import main components
import App from "./App"; // Main chatbot interface
import AdminPanel from "./admin/AdminPanel"; // The admin dashboard component
import Login from "./Login"; // The login page component
import ProtectedRoute from "./ProtectedRoute"; // Route protection for admin access


import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AppRouter = () => (
  <Router>
    <>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
        <Route path="/login" element={<Login />} />
      </Routes>
      <ToastContainer position="top-left" autoClose={2500} />
    </>
  </Router>
);

export default AppRouter;
