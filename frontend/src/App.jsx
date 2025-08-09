import React, { useState, useEffect, useRef } from "react";
import "./styles.css";

function App() {
  const [messages, setMessages] = useState([]); // {text, sender, time}
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const formatTime = (date) =>
    date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { text: input.trim(), sender: "user", time: formatTime(new Date()) };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg.text }),
      });

      if (!res.ok) throw new Error(`Error ${res.status}`);

      const data = await res.json();
      const botMsg = { text: data.reply, sender: "bot", time: formatTime(new Date()) };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      const errorMsg = {
        text: "Sorry, something went wrong. Please try again.",
        sender: "bot",
        time: formatTime(new Date()),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Text-to-speech for a specific message
  const speakMessage = (text) => {
    if ("speechSynthesis" in window) {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel(); // Stop any ongoing speech before starting new
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech not supported in this browser.");
    }
  };

  return (
    <div className="chat-container">
      <h2>🤖 AI Chatbot</h2>
      <div className="chat-box">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.sender}`}>
            <div className="message-text">{msg.text}</div>
            <div className="message-time">{msg.time}</div>
            {/* Add speaker icon only for bot messages */}
            {msg.sender === "bot" && (
              <div
                style={{
                  textAlign: "right",
                  marginTop: "4px",
                  cursor: "pointer",
                  fontSize: "18px",
                  color: "#eee",
                }}
                onClick={() => speakMessage(msg.text)}
                title="Listen to this message"
                aria-label="Listen to message"
              >
                🔊
              </div>
            )}
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      <div className="input-area">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          disabled={loading}
          rows={2}
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()}>
          {loading ? "Sending..." : "Send"}
        </button>
      </div>
    </div>
  );
}

export default App;
