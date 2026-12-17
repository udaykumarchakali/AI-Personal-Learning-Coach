
import { useState } from "react";
import type { KeyboardEvent } from "react";

import "./ChatAssistant.css";

import { askAssistant } from "../services/api";
import type { ChatMessage } from "../services/api";

// ==========================================
// 1. MESSAGE TYPE
// ==========================================

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
}

// ==========================================
// 2. COMPONENT PROPS
// ==========================================

interface ChatAssistantProps {
  learningContext: string;
}

// ==========================================
// 3. CHAT ASSISTANT COMPONENT
// ==========================================

function ChatAssistant({
  learningContext,
}: ChatAssistantProps) {

  // Store chat messages
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      content:
        "Hi! Welcome to your AI Learning Assistant. I have your learning roadmap. Ask me anything about your learning topics!",
    },
  ]);

  // Store user question
  const [question, setQuestion] = useState("");

  // Loading state
  const [loading, setLoading] = useState(false);

  // Error state
  const [error, setError] = useState("");

  // ==========================================
  // 4. HANDLE SEND MESSAGE
  // ==========================================

  const handleSendMessage = async () => {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || loading) {
      return;
    }

    // Prepare previous conversation history
    const conversationHistory: ChatMessage[] = messages
      .slice(1)
      .map((message) => ({
        role: message.role,
        content: message.content,
      }));

    // Create user message
    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: trimmedQuestion,
    };

    // Display user message
    setMessages((previousMessages) => [
      ...previousMessages,
      userMessage,
    ]);

    // Clear input
    setQuestion("");

    // Clear previous error
    setError("");

    // Start loading
    setLoading(true);

    try {
      // Call FastAPI AI Assistant
      const response = await askAssistant({
        question: trimmedQuestion,
        conversation_history: conversationHistory,
        learning_context: learningContext,
      });

      // Create AI response
      const aiMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: response.answer,
      };

      // Display AI response
      setMessages((previousMessages) => [
        ...previousMessages,
        aiMessage,
      ]);

    } catch (error) {
      console.error("AI Assistant Error:", error);

      setError(
        "Unable to get an AI response. Please check your backend and try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 5. HANDLE ENTER KEY
  // ==========================================

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  // ==========================================
  // 6. USER INTERFACE
  // ==========================================

  return (
    <div className="chat-container">

      {/* Chat Header */}

      <div className="chat-header">
        <div>
          <h2>AI Learning Assistant</h2>
          <p>Your personal learning companion</p>
        </div>

        <span className="chat-status">
          {loading ? "Thinking..." : "Online"}
        </span>
      </div>

      {/* Chat Messages */}

      <div className="chat-messages">

        {messages.map((message) => (
          <div
            key={message.id}
            className={`message-row ${message.role}`}
          >
            <div className="message-content">

              <span className="message-role">
                {message.role === "user"
                  ? "You"
                  : "AI Assistant"}
              </span>

              <div className="message-bubble">
                {message.content}
              </div>

            </div>
          </div>
        ))}

        {/* Loading Message */}

        {loading && (
          <div className="message-row assistant">
            <div className="message-content">

              <span className="message-role">
                AI Assistant
              </span>

              <div className="message-bubble">
                Thinking... Please wait.
              </div>

            </div>
          </div>
        )}

        {/* Error Message */}

        {error && (
          <p className="chat-error">
            {error}
          </p>
        )}

      </div>

      {/* Chat Input */}

      <div className="chat-input-container">

        <textarea
          value={question}
          onChange={(event) =>
            setQuestion(event.target.value)
          }
          onKeyDown={handleKeyDown}
          placeholder="Ask your learning question..."
          rows={2}
          disabled={loading}
        />

        <button
          type="button"
          onClick={handleSendMessage}
          disabled={!question.trim() || loading}
        >
          {loading ? "Thinking..." : "Send"}
        </button>

      </div>

      <p className="chat-hint">
        Press Enter to send. Use Shift + Enter for a new line.
      </p>

    </div>
  );
}

export default ChatAssistant;
