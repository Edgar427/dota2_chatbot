import { useEffect, useState } from "react";
import { getItemCounters, addItemCounter, updateItemCounter, deleteItemCounter } from "../api";
import { toast } from "react-toastify";

const ItemCounterForm = () => {
  const [heroName, setHeroName] = useState("");
  const [itemName, setItemName] = useState("");
  const [reason, setReason] = useState("");
  const [items, setItems] = useState([]);
  const [editId, setEditId] = useState(null);

   // Fetch item counter data for the selected hero
  const fetchItems = async () => {
    if (!heroName) return;
    try {
      const res = await getItemCounters(heroName);
      setItems(res.data);
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to fetch item counters");
    }
  };

  // Re-fetch counters whenever the hero name changes
  useEffect(() => {
    fetchItems();
  }, [heroName]);


  // Handles form submission: adds or updates an item counter
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!itemName || !reason) return toast.warning("⚠️ Please fill in both fields.");

    try {
      if (editId) {
         // Update existing item counter
        await updateItemCounter(editId, { item_name: itemName, reason });
        toast.success("✅ Item updated");
      } else {
        // Add new item counter
        await addItemCounter({ hero_name: heroName, item_name: itemName, reason });
        toast.success("✅ Item added");
      }

       // Reset form and refresh data
      setItemName("");
      setReason("");
      setEditId(null);
      fetchItems();
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to save item");
    }
  };

  // Loads existing item counter into the form for editing, Handles editing part
  const handleEdit = (i) => {
    setItemName(i.item_name);
    setReason(i.reason);
    setEditId(i.id);
  };
  

  // Handles deleting an item counter
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    try {
      await deleteItemCounter(id);
      fetchItems();
      toast.success("🗑️ Deleted");
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to delete");
    }
  };

  return (
    <div>
      <h2>Item Counters</h2>
      <input
        placeholder="Hero name"
        value={heroName}
        onChange={(e) => setHeroName(e.target.value)}
        style={{ marginBottom: "1rem", display: "block" }}
      />
      <form onSubmit={handleSubmit}>
        <input placeholder="Item Name" value={itemName} onChange={(e) => setItemName(e.target.value)} />
        <input placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
        <button type="submit">{editId ? "Update" : "Add"} Item</button>
        {editId && (
          <button type="button" onClick={() => { setItemName(""); setReason(""); setEditId(null); }} style={{ marginLeft: "8px" }}>
            Cancel
          </button>
        )}
      </form>
      <ul style={{ marginTop: "1rem" }}>
        {items.map((i) => (
          <li key={i.id}>
            <strong>{i.item_name}</strong>: {i.reason}
            <button onClick={() => handleEdit(i)}>✏️</button>
            <button onClick={() => handleDelete(i.id)}>🗑️</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ItemCounterForm;
