import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Shield, Search, ArrowRight, User } from 'lucide-react';
import { agentService } from '../services/api';

const ChatWindow = ({ onQueryExecuted }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(null); // 'Router' | 'Retrieval' | 'Guardian'
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, activeStep]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userQuestion = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userQuestion }]);
    setIsLoading(true);

    try {
      // Step 1: Router running
      setActiveStep('Router');
      await new Promise((r) => setTimeout(r, 600));

      // Step 2: Retrieval running
      setActiveStep('Retrieval');
      await new Promise((r) => setTimeout(r, 800));

      // Step 3: Guardian checking
      setActiveStep('Guardian');
      await new Promise((r) => setTimeout(r, 600));

      const response = await agentService.queryAgent(userQuestion);

      setMessages((prev) => [
        ...prev,
        {
          role: 'system',
          content: response.answer,
          status: response.status,
          sources: response.sources,
          transitions: response.transitions,
        },
      ]);
      
      if (onQueryExecuted) {
        onQueryExecuted(response);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'system',
          content: error.response?.data?.detail || 'An error occurred while executing the Agent graph workflow.',
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
      setActiveStep(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-black">
      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto">
            <div className="bg-white/10 p-4 rounded-full border border-zinc-800 mb-4 animate-bounce">
              <Bot className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white">Agentic Policy Resolver</h3>
            <p className="text-sm text-zinc-400 mt-2 leading-relaxed font-medium">
              Ask policy questions or submit HR issues. The system evaluates the query via the **Router**, retrieves segments from **Qdrant**, and sanitizes answers using the **Guardian**.
            </p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
          >
            {msg.role !== 'user' && (
              <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center flex-shrink-0 shadow-inner">
                <Bot className="w-4 h-4 text-white" />
              </div>
            )}
            
            <div className="max-w-2xl space-y-3">
              <div
                className={`p-4 rounded-2xl text-sm leading-relaxed shadow-lg ${
                  msg.role === 'user'
                    ? 'bg-white text-black font-semibold rounded-tr-none'
                    : msg.isError
                    ? 'bg-red-950/20 border border-red-900/30 text-red-350 rounded-tl-none'
                    : msg.status === 'escalated'
                    ? 'bg-amber-950/20 border border-amber-900/30 text-amber-300 rounded-tl-none'
                    : 'bg-zinc-900/80 border border-zinc-800 text-zinc-200 rounded-tl-none'
                }`}
              >
                {msg.content}
              </div>

              {/* Step Logs for completed transitions */}
              {msg.transitions && msg.transitions.length > 0 && (
                <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-3 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-widest">Agent Resolution Path</span>
                  <div className="space-y-1.5">
                    {msg.transitions.map((t, tIdx) => (
                      <div key={tIdx} className="flex items-center gap-2 text-xs text-zinc-400">
                        {t.agent === 'Router Agent' && <Shield className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />}
                        {t.agent === 'Retrieval Agent' && <Search className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />}
                        {t.agent === 'Guardian Agent' && <Shield className="w-3.5 h-3.5 text-zinc-450 flex-shrink-0" />}
                        <span className="font-bold text-zinc-300">{t.agent}:</span>
                        <span className="truncate text-zinc-400">{t.action}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Source citations drawer */}
              {msg.sources && msg.sources.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-zinc-550 tracking-widest">Sources Referenced</span>
                  <div className="flex flex-wrap gap-2">
                    {msg.sources.map((s, sIdx) => (
                      <div
                        key={sIdx}
                        className="bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 hover:border-zinc-750 transition-all cursor-default"
                      >
                        <span className="font-semibold text-zinc-350 truncate max-w-[125px]">{s.filename}</span>
                        <span className="text-zinc-600">|</span>
                        <span className="text-zinc-450 font-bold">Page {s.page}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-white/10 border border-zinc-850 flex items-center justify-center flex-shrink-0 shadow-inner">
                <User className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
        ))}

        {/* Real-time Agent Loop Indicator */}
        {isLoading && (
          <div className="flex gap-4 justify-start animate-pulse">
            <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            
            <div className="max-w-2xl space-y-3">
              <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl rounded-tl-none flex items-center gap-3">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
                <span className="text-sm text-zinc-400 font-medium">Orchestrator invoking state...</span>
              </div>

              {/* Dynamic steps tracker */}
              <div className="bg-zinc-900/50 border border-zinc-850 rounded-xl p-3.5 space-y-3">
                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Active State Monitor</span>
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <div className={`flex items-center gap-1.5 ${activeStep === 'Router' ? 'text-white font-bold' : 'text-zinc-550'}`}>
                    <Shield className={`w-3.5 h-3.5 ${activeStep === 'Router' ? 'animate-spin' : ''}`} />
                    <span>Router</span>
                  </div>
                  <ArrowRight className="w-3 h-3 text-zinc-700" />
                  <div className={`flex items-center gap-1.5 ${activeStep === 'Retrieval' ? 'text-white font-bold' : 'text-zinc-550'}`}>
                    <Search className={`w-3.5 h-3.5 ${activeStep === 'Retrieval' ? 'animate-pulse' : ''}`} />
                    <span>Retrieval</span>
                  </div>
                  <ArrowRight className="w-3 h-3 text-zinc-700" />
                  <div className={`flex items-center gap-1.5 ${activeStep === 'Guardian' ? 'text-white font-bold' : 'text-zinc-550'}`}>
                    <Shield className={`w-3.5 h-3.5 ${activeStep === 'Guardian' ? 'animate-ping' : ''}`} />
                    <span>Guardian</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input panel */}
      <form onSubmit={handleSubmit} className="p-4 bg-zinc-950 border-t border-zinc-900">
        <div className="relative flex items-center bg-zinc-900 border border-zinc-800 rounded-xl focus-within:border-zinc-500 transition-colors p-1 max-w-4xl mx-auto shadow-inner">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a policy question or raise an issue (e.g. 'sue company', 'leave balance')..."
            className="flex-1 bg-transparent px-4 py-3 text-sm focus:outline-none text-zinc-200 placeholder-zinc-600"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-3 bg-white hover:bg-zinc-200 disabled:bg-zinc-850 text-black rounded-lg transition-all active:scale-95 shadow-md"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatWindow;
