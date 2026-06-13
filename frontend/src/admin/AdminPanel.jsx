import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { logout } from "../api";

import HeroCounterForm from "./HeroCounterForm";
import ItemCounterForm from "./ItemCounterForm";
import TipForm from "./TipForm";
import FallbackCounterForm from "./FallbackCounterForm";
import MetaHeroForm from "./MetaHeroForm"; 

const AdminPanel = () => {
  const [tab, setTab] = useState("hero");// Controls which section to show
  const navigate = useNavigate();

  // Handels logout logic
  const handleLogout = async () => {
    try {
      await logout();
      toast.success("👋 Logged out!");
      navigate("/");// Sends you back to the chatbot
    } catch {
      toast.error("❌ Logout failed.");
    }
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <button onClick={handleLogout} style={{ position: "absolute", top: 10, left: 10, background: "#444", color: "#fff", padding: "6px 12px", borderRadius: "6px", border: "none", cursor: "pointer" }}>🚪 Logout</button>

      <Link to="/" style={{ background: "#333", color: "#fff", padding: "6px 12px", borderRadius: "6px", textDecoration: "none", fontSize: "14px", position: "absolute", top: 10, right: 10 }}>← Back to Chatbot</Link>

      <h1>⚙️ Admin Dashboard</h1>

      <div style={{ marginBottom: "1rem" }}>
        <button onClick={() => setTab("hero")} style={{ marginRight: "1rem" }}>Hero Counters</button>
        <button onClick={() => setTab("item")} style={{ marginRight: "1rem" }}>Item Counters</button>
        <button onClick={() => setTab("tip")} style={{ marginRight: "1rem" }}>Tips</button>
        <button onClick={() => setTab("fallback")} style={{ marginRight: "1rem" }}>Fallback Counters</button>
        <button onClick={() => setTab("meta")}>Meta Heroes</button> 
      </div>

      <hr style={{ marginBottom: "1.5rem" }} />

      {tab === "hero" && <HeroCounterForm />}
      {tab === "item" && <ItemCounterForm />}
      {tab === "tip" && <TipForm />}
      {tab === "fallback" && <FallbackCounterForm />}
      {tab === "meta" && <MetaHeroForm />} 
    </div>
  );
};

export default AdminPanel;
