
import { useState } from "react";
import type { KeyboardEvent } from "react";
import "./Voice.css";
import { useSpeech } from "../hooks/useSpeech";
import "./ChatAssistant.css";

import { askAssistant } from "../services/api";
import type { ChatMessage } from "../services/api";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
}

interface ChatAssistantProps {
  learningContext: string;
}

function ChatAssistant({ learningContext }: ChatAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      content:
        "Hi! Welcome to your AI Learning Assistant. I have your learning roadmap. Ask me anything about your learning topics!",
    },
  ]);

  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const {
    isListening,
    speechError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  } = useSpeech();

  const handleSendMessage = async () => {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || loading) return;

    const conversationHistory: ChatMessage[] = messages
      .slice(1)
      .map((message) => ({
        role: message.role,
        content: message.content,
      }));

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: trimmedQuestion,
    };

    setMessages((previous) => [...previous, userMessage]);
    setQuestion("");
    setError("");
    setLoading(true);

    try {
      const response = await askAssistant({
        question: trimmedQuestion,
        conversation_history: conversationHistory,
        learning_context: learningContext,
      });

      const aiMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: response.answer,
      };

      setMessages((previous) => [...previous, aiMessage]);
    } catch (error) {
      console.error("AI Assistant Error:", error);
      setError(
        "Unable to get an AI response. Please check your backend and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const handleVoiceInput = () => {
    if (isListening) {
      stopListening();
      return;
    }

    startListening((spokenText) => {
      setQuestion(spokenText);
    });
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div>
          <h2>AI Learning Assistant</h2>
          <p>Your personal learning companion</p>
        </div>

        <span className="chat-status">
          {loading ? "Thinking..." : "Online"}
        </span>
      </div>

      <div className="chat-messages">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message-row ${message.role}`}
          >
            <div className="message-content">
              <span className="message-role">
                {message.role === "user" ? "You" : "AI Assistant"}
              </span>

              <div className="message-bubble">
                {message.content}
              </div>

              {message.role === "assistant" && (
                <button
                  type="button"
                  className="voice-button"
                  onClick={() => speak(message.content)}
                >
                  🔊 Read Response
                </button>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="message-row assistant">
            <div className="message-content">
              <span className="message-role">AI Assistant</span>
              <div className="message-bubble">
                Thinking... Please wait.
              </div>
            </div>
          </div>
        )}

        {error && <p className="chat-error">{error}</p>}
      </div>

      <div className="chat-input-container">
        <textarea
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask your learning question..."
          rows={2}
          disabled={loading}
        />

        <div className="chat-voice-actions">
          <button
            type="button"
            onClick={handleVoiceInput}
            disabled={loading}
          >
            {isListening ? "⏹ Stop Mic" : "🎤 Speak Question"}
          </button>

          <button
            type="button"
            onClick={handleSendMessage}
            disabled={!question.trim() || loading}
          >
            {loading ? "Thinking..." : "Send"}
          </button>

          <button type="button" onClick={stopSpeaking}>
            Stop Voice
          </button>
        </div>
      </div>

      {speechError && (
        <p className="chat-error">{speechError}</p>
      )}

      {isListening && (
        <p className="chat-hint">
          Listening... Speak your question.
        </p>
      )}

      <p className="chat-hint">
        Press Enter to send. Use Shift + Enter for a new line.
      </p>
    </div>
  );
}

export default ChatAssistant;
