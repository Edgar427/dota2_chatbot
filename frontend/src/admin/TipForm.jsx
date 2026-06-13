import { useEffect, useState } from "react";
import { getTips, addTip, updateTip, deleteTip } from "../api";
import { toast } from "react-toastify";

const TipForm = () => {
  const [heroName, setHeroName] = useState("");
  const [tip, setTip] = useState("");
  const [tips, setTips] = useState([]);
  const [editId, setEditId] = useState(null);


  // Fetch tips data for the selected hero
  const fetchTips = async () => {
    if (!heroName) return;
    try {
      const res = await getTips(heroName);
      setTips(res.data);
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to fetch tips");
    }
  };

  // Re-fetch tips whenever the hero name changes
  useEffect(() => {
    fetchTips();
  }, [heroName]);


  // Handle form submission to either add or update a tip
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tip) return toast.warning("⚠️ Please enter a tip.");

    try {
      if (editId) {
        // Update existing tip
        await updateTip(editId, { tip });
        toast.success("✅ Tip updated");
      } else {
        // Add new tip
        await addTip({ hero_name: heroName, tip });
        toast.success("✅ Tip added");
      }

      setTip("");
      setEditId(null);
      fetchTips();
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to save tip");
    }
  };

  // Loads existing tip into the form for editing, Handles editing part
  const handleEdit = (t) => {
    setTip(t.tip);
    setEditId(t.id);
  };


  // handles delete, deletes after user conformation
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this tip?")) return;

    try {
      await deleteTip(id);
      fetchTips();
      toast.success("🗑️ Deleted");
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to delete");
    }
  };

  return (
    <div>
      <h2>Tips Against Heroes</h2>
      <input
        placeholder="Hero name"
        value={heroName}
        onChange={(e) => setHeroName(e.target.value)}
        style={{ marginBottom: "1rem", display: "block" }}
      />
      <form onSubmit={handleSubmit}>
        <input placeholder="Enter tip" value={tip} onChange={(e) => setTip(e.target.value)} />
        <button type="submit">{editId ? "Update" : "Add"} Tip</button>
        {editId && (
          <button type="button" onClick={() => { setTip(""); setEditId(null); }} style={{ marginLeft: "8px" }}>
            Cancel
          </button>
        )}
      </form>
      <ul style={{ marginTop: "1rem" }}>
        {tips.map((t) => (
          <li key={t.id}>
            {t.tip}
            <button onClick={() => handleEdit(t)}>✏️</button>
            <button onClick={() => handleDelete(t.id)}>🗑️</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TipForm;
