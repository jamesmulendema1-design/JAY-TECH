import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Headphones, ExternalLink, ShieldCheck, ArrowLeft } from 'lucide-react';
import { ChatMessage } from '../types.js';

interface SupportTabProps {
  user: any;
  whatsappLink: string;
  onTabChange?: (tab: any) => void;
}

export default function SupportTab({ user, whatsappLink, onTabChange }: SupportTabProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/chat/${user.phone}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
        
        // If there is any unread message from admin, clear it
        const hasUnread = data.some((m: ChatMessage) => m.sender === 'admin' && !m.read);
        if (hasUnread) {
          fetch('/api/chat/read', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: user.phone })
          }).catch(err => console.error("Error updating read status", err));
        }
      }
    } catch (err) {
      console.error("Error reading support logs", err);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // Poll support replies
    return () => clearInterval(interval);
  }, [user.phone]);

  useEffect(() => {
    if (shouldAutoScroll && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, shouldAutoScroll]);

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const threshold = 60; // scroll offset threshold
    const isAtBottom = container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
    setShouldAutoScroll(isAtBottom);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const textToSend = inputText.trim();
    setInputText('');
    setSending(true);
    setShouldAutoScroll(true); // Force scroll to bottom on new message submission

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: user.phone,
          sender: 'user',
          message: textToSend
        })
      });
      setSending(false);
      if (res.ok) {
        fetchMessages();
      } else {
        alert("Unable to dispatch message");
      }
    } catch (err) {
      setSending(false);
      alert("Network exception posting support ticket.");
    }
  };

  return (
    <div className="space-y-6">
      {onTabChange && (
        <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 mb-2">
          <button
            onClick={() => onTabChange('dashboard')}
            className="flex items-center gap-1.5 text-sm font-black text-slate-300 hover:text-white cursor-pointer active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Dashboard
          </button>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Help Desk Support</span>
        </div>
      )}

      <div id="support-tab-root" className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4">
      {/* LEFT CHAT CLIENT */}
      <div className="lg:col-span-8 bg-[#181a20] rounded-2xl border border-[#252830] shadow-xs flex flex-col h-[550px] text-white">
        {/* Chat Header */}
        <div className="p-4 border-b border-[#252830] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-950/40 text-blue-400 rounded-xl flex items-center justify-center border border-blue-900/40 relative">
              <Headphones className="w-5 h-5" />
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-secondary border-2 border-[#181a20] rounded-full pulse-circle" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-white">24/7 Operations Help Desk</h4>
              <p className="text-[10px] text-slate-400 font-medium">Response time • Within 5 minutes</p>
            </div>
          </div>
        </div>

        {/* Chat Board Messages */}
        <div 
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-900/60"
        >
          {messages.length === 0 ? (
            <div className="text-center py-24 space-y-2">
              <MessageSquare className="w-10 h-10 text-slate-650 mx-auto" />
              <p className="text-slate-400 font-medium text-sm">Initiate your transaction support ticket.</p>
              <p className="text-[10px] text-slate-400">Write your question below and our localized agents will reply shortly.</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isAdmin = msg.sender === 'admin';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isAdmin ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[75%] p-3.5 rounded-2xl text-xs sm:text-sm shadow-xs ${isAdmin ? 'bg-slate-950 border border-[#252830] text-slate-100 rounded-tl-none' : 'bg-[#1e232f] text-slate-100 border border-[#2d3240] rounded-tr-none'}`}
                  >
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                    <span className={`block text-[8px] mt-1.5 text-right font-mono ${isAdmin ? 'text-slate-500' : 'text-blue-400'}`}>
                      {new Date(msg.createdAt).toLocaleTimeString('en-ZM', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* Chat input box */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-[#252830] flex gap-2 bg-[#181a20] rounded-b-2xl">
          <input
            id="chat-text-input"
            type="text"
            required
            disabled={sending}
            placeholder="Type your transaction reference or query here..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 px-4 py-3 border border-[#252830] bg-slate-900 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white disabled:opacity-60 font-medium"
          />
          <button
            id="chat-send-btn"
            type="submit"
            disabled={sending}
            className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition-all flex items-center justify-center shrink-0 cursor-pointer font-bold"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>

      {/* RIGHT TELEPHONY PANEL */}
      <div className="lg:col-span-4 bg-[#181a20] p-6 sm:p-8 rounded-2xl border border-[#252830] shadow-xs space-y-6 self-start text-white">
        <h4 className="font-display font-bold text-lg text-white border-b border-[#252830] pb-3">Alternative Channels</h4>

        <div className="p-5 bg-gradient-to-br from-emerald-950/80 to-teal-950 text-white rounded-2xl border border-emerald-900/40 shadow-md space-y-4">
          <h5 className="font-display font-bold text-sm">Join WhatsApp Channel</h5>
          <p className="text-xs text-emerald-100 leading-relaxed">
            Need localized support regarding deposits? Join our active WhatsApp group. Discuss transaction clearing with 5,000+ peers in our moderated community.
          </p>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md border border-emerald-500/30"
          >
            Open WhatsApp Community <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="space-y-3.5 text-xs text-slate-400">
          <div className="flex gap-2.5 items-start">
            <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <p>Our support desks NEVER ask for your password. Do not share credentials or active OTPs with anybody.</p>
          </div>
          <div className="flex gap-2.5 items-start">
            <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <p>Withdrawals are cleared directly according to payment queues. Do not pay any agent who promises fast clearances.</p>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
