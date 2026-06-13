import { useEffect, useState } from "react";
import {
  getFallbackCountersAdmin,
  addFallbackCounter,
  updateFallbackCounter,
  deleteFallbackCounter,
} from "../api";
import { toast } from "react-toastify";

const FallbackCounterForm = () => {
  const [heroName, setHeroName] = useState("");
  const [counterHero, setCounterHero] = useState("");
  const [reason, setReason] = useState("");
  const [counters, setCounters] = useState([]);
  const [editId, setEditId] = useState(null);


  // Fetch the counter data for a selected hero
  const fetchCounters = async () => {
    if (!heroName) return;
    try {
        const res = await getFallbackCountersAdmin(heroName);
        console.log("Fallback response:", res.data);
        setCounters(res.data || []);        
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to fetch fallback counters");
    }
  };

  // Re-fetch the counters whenever hero name changes
  useEffect(() => {
    fetchCounters();
  }, [heroName]);


  // Handle form submission (add a new counter or update an existing one)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!counterHero || !reason) return toast.warning("⚠️ Please fill in both fields.");

    try {
      if (editId) {
        // Update an existing counter
        await updateFallbackCounter(editId, {
          hero_name: heroName,
          counter_hero: counterHero,
          reason,
        });
        toast.success("✅ Fallback counter updated");
      } else {
        // Add a new counter
        await addFallbackCounter({
          hero_name: heroName,
          counter_hero: counterHero,
          reason,
        });
        toast.success("✅ Fallback counter added");
      }

      // Reset form and refresh data
      setCounterHero("");
      setReason("");
      setEditId(null);
      fetchCounters();
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to save fallback counter");
    }
  };


  // Loads existing counter into the form for editing, Handles editing part
  const handleEdit = (c) => {
    setCounterHero(c.counter_hero);
    setReason(c.reason);
    setEditId(c.id);
  };

//Handles deleting a counter
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this fallback counter?")) return;
    try {
      await deleteFallbackCounter(id);
      fetchCounters();
      toast.success("🗑️ Deleted");
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to delete");
    }
  };

  return (
    <div>
      <h2>Fallback Counters</h2>
  
      <input
        placeholder="Hero name"
        value={heroName}
        onChange={(e) => setHeroName(e.target.value)}
        style={{ marginBottom: "1rem", display: "block" }}
      />
  
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Counter Hero"
          value={counterHero}
          onChange={(e) => setCounterHero(e.target.value)}
        />
        <input
          placeholder="Reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <button type="submit">
          {editId ? "Update" : "Add"} Fallback
        </button>
        {editId && (
          <button
            type="button"
            onClick={() => {
              setCounterHero("");
              setReason("");
              setEditId(null);
            }}
            style={{ marginLeft: "8px" }}
          >
            Cancel
          </button>
        )}
      </form>
  
      <ul style={{ marginTop: "1rem" }}>
        {counters.map((c) => (
          <li key={c.id}>
            <strong>{c.counter_hero}</strong>: {c.reason}
            <button onClick={() => handleEdit(c)}>✏️</button>
            <button onClick={() => handleDelete(c.id)}>🗑️</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FallbackCounterForm;
