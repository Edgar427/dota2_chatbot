import React, { useState, useEffect, useRef } from "react";
import { getMostSearched, getChatData, getMetaHeroes} from "./api";
import "./App.css";
import { getHeroImageUrl } from "./heroImages";
import { getItemImageUrl } from "./itemImages";
import { Link } from "react-router-dom";

function App() {
  // Input state for user message
  const [input, setInput] = useState("");

  // Holds all chatbot messages
  const [messages, setMessages] = useState([]);

  // Most searched queries
  const [mostSearched, setMostSearched] = useState([]);

  // Last selected hero, used in the fallback queries
  const [currentHero, setCurrentHero] = useState(null); 

  // Used for the auto-scroll, ref for scrolling to the bottom of the chat
  const chatEndRef = useRef(null);

  // Help popup toggle
  const [showHelp, setShowHelp] = useState(false);
  const toggleHelp = () => setShowHelp((prev) => !prev);

  // Meta heroes
  const [metaHeroes, setMetaHeroes] = useState([]);


  // Load the meta heroes
  useEffect(() => {
    getMetaHeroes()
      .then((res) => setMetaHeroes(res.data || [])) // assuming backend returns an array directly
      .catch((err) => console.error("Failed to load meta heroes", err));
  }, []);

  // Load pervious  chat messages from sessionStorage
  useEffect(() => {
    const saved = sessionStorage.getItem("chatHistory");
    const parsed = saved ? JSON.parse(saved) : null;
    if (parsed && parsed.length > 0) {
      setMessages(parsed);
    } else {

      // Welcome message when opening chatbot
      setMessages([
        { sender: "bot", text: " Hi, I'm your Dota 2 Assistant — a rule-based chatbot here to help you counter heroes effectively!" },
        {
          sender: "bot",
          text: " Try typing: hero counters for Huskar. To explore everything I can do, click the 'Help' button at the top left.",
        },

      ]);
    }
  }, []);


  // Save current chat to sessionStorage
  useEffect(() => {
    if (messages.length > 0) {
      sessionStorage.setItem("chatHistory", JSON.stringify(messages));
    }
  }, [messages]);


  // Load most searched queries
  useEffect(() => {
    getMostSearched()
      .then((res) => setMostSearched(res.data))
      .catch((err) => console.error("Error fetching most searched", err));
  }, []);

  // Scroll to the botttom when new messages are added, the auto scroll feature
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);


  // Clears the current chat and changes the welcome message
  const handleClearChat = () => {
    setMessages([
      { sender: "bot", text: " Chat Cleared!" },
      {
        sender: "bot",
        text: "To explore everything I can do, click the 'Help' button at the top left.",
      },
    ]);
    setCurrentHero(null); 
  };


  // Handles sending user input
  const handleSend = async () => {
    if (!input.trim()) return;
  
    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
  
    const lowerInput = input.toLowerCase();
    let endpoint = null;
    let heroName = "";
  

    // Determines what type of query it is, based on structured queries
    if (lowerInput.startsWith("hero counters for")) {
      if (lowerInput.includes("from opendota")) {
        endpoint = "get_counters";
        heroName = input
          .slice("hero counters for".length)
          .replace("from opendota", "")
          .trim();
      } else {
        endpoint = "manual_counters";
        heroName = input.slice("hero counters for".length).trim();
      }
      setCurrentHero(heroName);
    } else if (lowerInput.startsWith("item counters for")) {
      endpoint = "item_counters";
      heroName = input.slice("item counters for".length).trim();
      setCurrentHero(null);
    } else if (lowerInput.startsWith("tips when playing against")) {
      endpoint = "tips";
      heroName = input.slice("tips when playing against".length).trim();
      setCurrentHero(null);
    } else if (lowerInput === "those heroes are banned" && currentHero) {
      endpoint = "fallback_counters";
      heroName = currentHero;
    } else {

      // Handle invalid commands, bot shows all the accepted queries
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: `⚠️ Please use:<br />
          • hero counters for [Hero]<br />
          • hero counters for [Hero] from opendota<br />
          • item counters for [Hero]<br />
          • tips when playing against [Hero]<br />
          • those heroes are banned`
        },
      ]);
      setInput("");
      return;
    }
  
    try {
      const res = await getChatData(endpoint, heroName);
      const data = res.data;
      let formatted = "";
  

      // Format different type of data based on endpoints
      if (endpoint === "manual_counters") {
        formatted = `
    <div class="counter-list">
      ${data.counters
        .map(
          (c) => `
        <div class="counter-line">
          <img class="counter-image" src="${getHeroImageUrl(c.counter_hero)}" alt="${c.counter_hero}" />
          <div class="counter-details">
            <strong>${c.counter_hero}</strong> – ${c.reason}
          </div>
        </div>`
        )
        .join("")}
    </div>
  `;
      } else if (endpoint === "fallback_counters") {
        if (!data.fallback_counters || data.fallback_counters.length === 0) {
          throw new Error("No fallback data");
        }
  
        formatted = `
  <div class="counter-list">
    ${data.fallback_counters
      .map(
        (c) => `
      <div class="counter-line">
        <img class="counter-image" src="${getHeroImageUrl(c.counter_hero)}" alt="${c.counter_hero}" />
        <div class="counter-details">
          <strong>${c.counter_hero}</strong> – ${c.reason}
        </div>
      </div>`
      )
      .join("")}
  </div>
`;

      } else if (endpoint === "get_counters") {
        formatted = `
  <div class="counter-list">
    ${data.counters
      .map(
        (c) => `
      <div class="counter-line">
        <strong>${c.opposing_hero}</strong> – ${c.win_rate.toFixed(2)}% win rate
      </div>`
      )
      .join("")}
  </div>
`;

      } else if (endpoint === "item_counters") {
        formatted = `
  <div class="counter-list">
    ${data.item_counters
      .map(
        (c) => `
      <div class="counter-line">
        <img class="counter-image" src="${getItemImageUrl(c.item_name)}" alt="${c.item_name}" />
        <div class="counter-details">
          <strong>${c.item_name}</strong> – ${c.reason}
        </div>
      </div>`
      )
      .join("")}
  </div>
`;

      } else if (endpoint === "tips") {
        formatted = `
  <div class="counter-list">
    ${data.tips.map((tip, i) => `<div>${i + 1}. ${tip}</div>`).join("")}
  </div>
`;

      }
      // Add bot messages
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: `${
            endpoint === "tips"
              ? `Tips when playing against ${heroName}:`
              : `Top ${
                  endpoint === "item_counters"
                    ? "item"
                    : endpoint === "get_counters"
                    ? "hero (OpenDota)"
                    : endpoint === "fallback_counters"
                    ? "fallback"
                    : "hero"
                } counters for ${heroName}:`
          }${formatted}`,
        },
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "❌ Could not find data for that hero." },
      ]);
    }
  
    setInput("");
  };
  

  // Submit on enter key
  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSend();
  };

  

  // Redner the component
  return (
    
    <main>
      <header style={{ position: "absolute", top: 10, left: 20 }}>
  <button onClick={toggleHelp} style={{ background: "#00c2ff", color: "#000", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer", fontSize: "14px" }}>
    {showHelp ? "❌ Close Help" : "ℹ️ Help"}
  </button>

  {showHelp && (
    <div style={{ marginTop: "10px", background: "#e0f7ff", color: "#000", padding: "12px", border: "1px solid #00a4cc", borderRadius: "8px", width: "300px", fontSize: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
      <strong> How to Use:</strong><br /><br />
      • hero counters for <em>(HERO)</em><br />
      • hero counters for <em>(HERO)</em> from opendota <em>(unreliable)</em><br />
      • item counters for <em>(HERO)</em><br />
      • tips when playing against <em>(HERO)</em><br />
      • those heroes are banned (fallback mode)<br /><br />
       Click on a "Most Searched" query or a "Meta Hero" for quick use!
    </div>
  )}
</header>

  <section className="most-searched">
    <h3>Most Searched</h3>
    <ul>
      {mostSearched.map((item, i) => (
        <li key={i} onClick={() => setInput(item.query)} className="search-item">
           {item.query}
        </li>
      ))}
    </ul> 
    
  <h3 >Meta Heroes</h3>
  <ul>
    {metaHeroes.map((hero, i) => (
      <li
        key={i}
        onClick={() => setInput(`hero counters for ${hero.hero_name}`)}
        className="search-item"
      >
        {hero.hero_name}
      </li>
    ))}
  </ul>



    <button
  onClick={handleClearChat}
  style={{
    marginBottom: "1rem",
    backgroundColor: "#ff4d4d",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    padding: "6px 12px",
    cursor: "pointer",
  }}
>
  🗑 Clear Chat
</button>

</section>

  {/* Right Side – Chatbot */}
  <section className="chat-container">
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <img src="/dota2logo.png" alt="Dota 2 Logo" style={{ height: "50px", marginRight: "10px" }} />
            <h1 style={{ margin: 0 }}>DotaBot</h1>
          </div>


      <Link
        to="/admin"
        style={{
          background: "#00c2ff",
          color: "#000",
          padding: "6px 12px",
          borderRadius: "8px",
          textDecoration: "none",
          fontSize: "14px",
        }}
      >
        🛠 Admin Panel
      </Link>
    </div>

    <div className="chat-box">
      {messages.map((msg, index) => (
        <div key={index} className={`chat-bubble ${msg.sender}`}>
          {msg.sender === "user" && <div className="avatar">👤</div>}
          <div className="message-text" dangerouslySetInnerHTML={{ __html: msg.text }} />
        </div>
      ))}
      <div ref={chatEndRef} />

    </div>

    <div className="chat-input">
      <input
        type="text"
        placeholder="Ask counters for a hero"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyPress}
      />
      <button onClick={handleSend}>Send</button>
    </div>
  </section>
</main>

  );
}

export default App;
