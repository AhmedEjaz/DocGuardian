import { useState } from "react";
import { answerQuestion } from "../chatAnswers";

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    setAnswer(answerQuestion(question));
  };

  if (!open) {
    return (
      <button className="chat-button" aria-label="Open the chatbot" onClick={() => setOpen(true)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-4l-3 3-3-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
          <path d="M8 11c1.200 2 6.800 2 8 0" />
        </svg>
      </button>
    );
  }

  return (
    <aside className="chat" aria-label="Chatbot">
      <button className="chat-close" aria-label="Close the chatbot" onClick={() => setOpen(false)}>×</button>
      <div>
        <h2>DOCGUARDIAN</h2>
        <p>Chat demo <span className="badge">NOT AI</span></p>
      </div>
      <hr />
      <h3>ChatBot</h3>
      <form onSubmit={handleSubmit}>
        <input
          aria-label="Your question"
          placeholder="Type your question…"
          maxLength={300}
          required
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
        />
        <button aria-label="Ask">→</button>
      </form>
      <div className="chat-answer" role="status">{answer || "Answer will appear here…"}</div>
      <p className="small">
        This demo gives prepared answers. The original used an AI model. Your
        question stays in your browser.
      </p>
    </aside>
  );
}
