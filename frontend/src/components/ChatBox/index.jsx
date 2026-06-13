import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Loader2, HelpCircle, FileText, ChevronRight } from 'lucide-react';
import chatService from '../../services/chatService';

const ChatBox = ({ documentId }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingHistory, setFetchingHistory] = useState(true);
  const messagesEndRef = useRef(null);

  const suggestedQuestions = [
    'Can the agreement be terminated early?',
    'What are my payment obligations?',
    'Is there a non-compete restriction?',
    'What happens if either party breaches?'
  ];

  useEffect(() => {
    const fetchHistory = async () => {
      setFetchingHistory(true);
      try {
        const history = await chatService.getChatHistory(documentId);
        const formatted = [];
        history.forEach((h) => {
          formatted.push({ sender: 'user', text: h.question });
          formatted.push({ sender: 'bot', text: h.answer, sources: h.sources || [] });
        });
        setMessages(formatted);
      } catch (err) {
        console.error('Failed to load chat history:', err);
      } finally {
        setFetchingHistory(false);
      }
    };

    fetchHistory();
  }, [documentId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim() || loading) return;

    setMessages((prev) => [...prev, { sender: 'user', text }]);
    setInput('');
    setLoading(true);

    try {
      const response = await chatService.sendMessage(documentId, text);
      
      setMessages((prev) => [
        ...prev,
        { 
          sender: 'bot', 
          text: response.answer,
          sources: response.sources || []
        }
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'Error: Failed to fetch response. Make sure the AI service is online.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="premium-card flex flex-col h-[580px] overflow-hidden bg-white">
      {/* Panel Header */}
      <div className="px-6 py-4 border-b border-border-premium bg-bg-primary/50 flex items-center space-x-3">
        <div className="p-2 bg-accent-soft text-accent-primary rounded-lg border border-accent-primary/10">
          <Bot className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-extrabold text-text-primary tracking-tight">Legal AI Copilot Assistant</h3>
          <p className="text-[9px] text-text-secondary font-bold uppercase tracking-wider mt-0.5">Context restricted to contract terms</p>
        </div>
      </div>

      {/* Suggested Questions */}
      {messages.length === 0 && !loading && !fetchingHistory && (
        <div className="px-6 pt-5">
          <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider block mb-2.5 flex items-center gap-1.5">
            <HelpCircle className="h-4 w-4 text-accent-primary" />
            Suggested Legal Inquiries
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                className="text-left px-4 py-2.5 border border-border-premium bg-[#F9FAFB] rounded-xl text-xs text-text-primary hover:bg-bg-primary hover:border-accent-primary transition-all font-semibold leading-relaxed"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message List */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {fetchingHistory ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-8 w-8 text-accent-primary animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col h-full items-center justify-center text-center py-8 text-text-secondary">
            <Bot className="h-12 w-12 text-[#9CA3AF] mb-3" />
            <p className="font-bold text-text-primary">Ask a contract question</p>
            <p className="text-xs text-text-secondary max-w-sm leading-relaxed mt-1">
              Ask about terminations, notice periods, payments, warranties, or liability limits.
            </p>
          </div>
        ) : (
          messages.map((m, idx) => {
            const isBot = m.sender === 'bot';
            return (
              <div
                key={idx}
                className={`flex items-start space-x-3 animate-slide-up ${
                  isBot ? '' : 'flex-row-reverse space-x-reverse'
                }`}
              >
                {/* Avatar Icon */}
                <div
                  className={`h-8 w-8 rounded-lg shrink-0 border flex items-center justify-center
                    ${
                      isBot
                        ? 'bg-accent-soft border-accent-primary/10 text-accent-primary'
                        : 'bg-accent-primary border-accent-primary text-white'
                    }
                  `}
                >
                  {isBot ? <Bot className="h-4.5 w-4.5" /> : <User className="h-4.5 w-4.5" />}
                </div>

                {/* Message Bubble */}
                <div className="space-y-1.5 max-w-[80%]">
                  <div
                    className={`px-4 py-3 rounded-2xl text-xs leading-relaxed font-semibold
                      ${
                        isBot
                          ? 'bg-[#F3F4F6] border border-border-premium text-text-primary'
                          : 'bg-accent-primary text-white shadow-sm'
                      }
                    `}
                  >
                    {m.text}
                  </div>

                  {/* Sources Citations Accordion */}
                  {isBot && m.sources && m.sources.length > 0 && (
                    <details className="text-[10px] text-accent-primary pl-1 cursor-pointer select-none">
                      <summary className="font-bold uppercase tracking-wider py-1 hover:underline select-none">
                        View references ({m.sources.length})
                      </summary>
                      <div className="mt-1.5 space-y-1.5 border-l-2 border-border-premium pl-3 py-1 font-mono text-[9px] text-text-secondary select-all max-h-36 overflow-y-auto">
                        {m.sources.map((s, sIdx) => (
                          <div key={sIdx} className="bg-bg-primary p-2 rounded border border-border-premium flex items-start gap-1.5">
                            <FileText className="h-3.5 w-3.5 shrink-0 text-text-secondary mt-0.5" />
                            <span>"{s}"</span>
                          </div>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Loader while bot is typing */}
        {loading && (
          <div className="flex items-start space-x-3">
            <div className="h-8 w-8 rounded-lg shrink-0 border bg-accent-soft border-accent-primary/10 text-accent-primary flex items-center justify-center">
              <Bot className="h-4.5 w-4.5" />
            </div>
            <div className="px-4 py-3 bg-[#F3F4F6] border border-border-premium rounded-2xl flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 bg-accent-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-1.5 h-1.5 bg-accent-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-1.5 h-1.5 bg-accent-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="p-4 border-t border-border-premium bg-bg-primary/30 flex items-center space-x-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          disabled={loading || fetchingHistory}
          placeholder="Ask a question about this contract..."
          className="flex-1 px-4 py-3 bg-white border border-border-premium hover:border-[#CBD5E1] focus:border-accent-primary rounded-xl text-xs text-text-primary placeholder-text-secondary focus:outline-none transition-colors"
        />
        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || loading}
          className="p-3 bg-accent-primary hover:bg-opacity-95 disabled:bg-[#D1D5DB] disabled:text-[#9CA3AF] active:scale-95 text-white rounded-xl transition-all shadow-sm"
        >
          <Send className="h-4.5 w-4.5" />
        </button>
      </div>
    </div>
  );
};

export default ChatBox;
