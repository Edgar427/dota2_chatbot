import { useEffect, useState } from "react";
import { getMetaHeroes, addMetaHero, updateMetaHero, deleteMetaHero } from "../api";
import { toast } from "react-toastify";

const MetaHeroForm = () => {
  const [heroes, setHeroes] = useState([]);
  const [heroName, setHeroName] = useState("");
  const [editId, setEditId] = useState(null);


 // Fetch all meta heroes from the database
  const fetchHeroes = async () => {
    try {
      const res = await getMetaHeroes();
      setHeroes(res.data);
    } catch (err) {
      toast.error("❌ Failed to load meta heroes");
    }
  };

  useEffect(() => {
    fetchHeroes();
  }, []);


  // Handle form submission to add or update a meta hero
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!heroName) return toast.warning("⚠️ Enter hero name");

    try {
      if (editId) {
        // Update existing meta hero
        await updateMetaHero(editId, { hero_name: heroName });
        toast.success("✅ Meta Hero Updated!");
      } else {
        // Add new meta hero
        await addMetaHero({ hero_name: heroName });
        toast.success("✅ Meta Hero Added!");
      }
      // Reset form and refresh hero list
      setHeroName("");
      setEditId(null);
      fetchHeroes();
    } catch {
      toast.error("❌ Failed to save hero");
    }
  };

// Load hero data(hero name) into form for editing
  const handleEdit = (h) => {
    setHeroName(h.hero_name);
    setEditId(h.id);
  };

  // Delete a meta hero after confirmation
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this meta hero?")) return;
    try {
      await deleteMetaHero(id);
      toast.success("🗑️ Deleted");
      fetchHeroes();
    } catch {
      toast.error("❌ Failed to delete");
    }
  };

  return (
    <div>
      <h2>Meta Heroes</h2>
      <form onSubmit={handleSubmit}>
        <input value={heroName} onChange={(e) => setHeroName(e.target.value)} placeholder="Hero Name" />
        <button type="submit">{editId ? "Update" : "Add"} Meta</button>
        {editId && (
          <button type="button" onClick={() => { setHeroName(""); setEditId(null); }} style={{ marginLeft: "8px" }}>
            Cancel
          </button>
        )}
      </form>

      <ul style={{ marginTop: "1rem" }}>
        {heroes.map((h) => (
          <li key={h.id}>
            <strong>{h.hero_name}</strong>
            <button onClick={() => handleEdit(h)}>✏️</button>
            <button onClick={() => handleDelete(h.id)}>🗑️</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MetaHeroForm;
