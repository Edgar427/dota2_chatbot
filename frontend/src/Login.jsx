// src/Login.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { login } from "./api";

const Login = () => {

  // Store what the user types in the username and password fields
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  //Used to redirect the user to the admin panel
  const navigate = useNavigate();

  // Handle form submission
  const handleLogin = async (e) => {  
    e.preventDefault();

    // Validate inputs
    if (!username || !password) {
      toast.warning(" Username and password required.");
      return;
    }

    try {
      await login({ username, password });
      toast.success("✅ Logged in!");
      navigate("/admin"); // redirect to the admin panel if success
    } catch (err) {
      console.error(err);
      toast.error("❌ Invalid login credentials.");
    }
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "400px", margin: "auto", fontFamily: "Arial" }}>
      <h2>Admin Login</h2>
      <form onSubmit={handleLogin}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ display: "block", marginBottom: "1rem", width: "100%" }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ display: "block", marginBottom: "1rem", width: "100%" }}
        />
        <button type="submit" style={{ width: "100%" }}>Login</button>
      </form>

      <Link to="/" style={{ background: "#333", color: "#fff", padding: "6px 12px", borderRadius: "6px", textDecoration: "none", fontSize: "14px", position: "absolute", top: 10, right: 10 }}>
        ← Back to Chatbot
      </Link>
    </div>
  );
};

export default Login;
