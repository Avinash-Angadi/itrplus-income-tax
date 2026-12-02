import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExpand, faCompress, faTimes, faSpinner } from '@fortawesome/free-solid-svg-icons';
import './ChatBot.css';

const ChatBot = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      text: "👋 Hi there! I'm your SmartSaver Assistant. Ask me anything about tax filing, investments, or money management.",
      sender: 'bot',
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [isVisible, setIsVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(false);
  const messageEndRef = useRef(null);

  const scrollToBottom = () => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput) return;

    const userMessage = {
      text: trimmedInput,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const question = trimmedInput.toLowerCase();
      let botText;

      if (question.includes('tax') || question.includes('itr')) {
        botText = 'Use the ITR estimator or compare tax regime tools to estimate liability. Keep salary, other income, deductions, and assessment year details ready before filing.';
      } else if (question.includes('80c') || question.includes('deduction')) {
        botText = 'Common Section 80C options include ELSS, PPF, EPF, LIC premiums, tuition fees, and home loan principal, subject to the applicable annual limit.';
      } else if (question.includes('saving') || question.includes('investment')) {
        botText = 'Start with an emergency fund, then diversify investments based on your risk, horizon, and tax goals. Review SIPs and insurance coverage regularly.';
      } else if (question.includes('budget')) {
        botText = 'A practical budget starts with needs, then savings, then discretionary spending. Track expenses for one month before setting category limits.';
      } else {
        botText = 'I can help with tax filing, Section 80C deductions, budgeting, investments, and savings planning. Please ask a specific question.';
      }

      const botMessage = {
        text: botText,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          text: `⚠️ Sorry, there was a problem reaching the assistant.\n${err.message}`,
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  if (!isVisible) return null;

  return (
    <div className={`chatbot-container ${isFullscreen ? 'fullscreen' : ''}`}>
      <div className="chatbot-header">
        <h2>💬 SmartSaver ChatBot</h2>
        <div className="chatbot-controls">
          <button className="fullscreen-btn" onClick={() => setIsFullscreen(!isFullscreen)}>
            <FontAwesomeIcon icon={isFullscreen ? faCompress : faExpand} />
          </button>
          <button className="close-btn" onClick={() => setIsVisible(false)}>
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>
      </div>

      <div className="messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender}`}>
            <div className="message-text">{msg.text}</div>
            <div className="timestamp">{msg.timestamp}</div>
          </div>
        ))}
        {loading && (
          <div className="message bot">
            <div className="message-text">
              <FontAwesomeIcon icon={faSpinner} spin /> Thinking...
            </div>
          </div>
        )}
        <div ref={messageEndRef} />
      </div>

      <div className="input-container">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything..."
        />
        <button className="send-btn" onClick={handleSend}>Send</button>
      </div>
    </div>
  );
};

export default ChatBot;
