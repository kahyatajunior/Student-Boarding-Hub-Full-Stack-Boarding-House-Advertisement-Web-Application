'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import type { Conversation, Message, User } from '@/lib/types';
import { useAuthStore } from '@/store/authStore';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatDate, getInitials } from '@/lib/utils';
import toast from 'react-hot-toast';
import { HiPaperAirplane, HiArrowLeft } from 'react-icons/hi';

export default function MessagesPage() {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const res = await api.get('/messages/conversations');
        setConversations(res.data.data.conversations);
      } catch {} finally { setLoading(false); }
    };
    fetchConversations();
  }, []);

  const selectConversation = async (chatUser: User) => {
    setSelectedUser(chatUser);
    try {
      const res = await api.get(`/messages/${chatUser._id}`);
      setMessages(res.data.data.messages);
    } catch { toast.error('Failed to load messages'); }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedUser) return;
    setSending(true);
    try {
      const res = await api.post('/messages', { receiverId: selectedUser._id, content: newMessage });
      setMessages((prev) => [...prev, res.data.data.message]);
      setNewMessage('');
    } catch { toast.error('Failed to send message'); }
    finally { setSending(false); }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-foreground mb-8">Messages</h1>

      <div className="bg-card rounded-xl border border-border overflow-hidden" style={{ height: '600px' }}>
        <div className="grid grid-cols-1 md:grid-cols-3 h-full">
          {/* Conversation List */}
          <div className={`border-r border-border overflow-y-auto ${selectedUser ? 'hidden md:block' : ''}`}>
            {conversations.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">No conversations yet</div>
            ) : (
              conversations.map((conv) => (
                <button key={conv.user._id} onClick={() => selectConversation(conv.user)}
                  className={`w-full p-4 text-left hover:bg-muted/50 transition-colors border-b border-border ${
                    selectedUser?._id === conv.user._id ? 'bg-muted' : ''
                  }`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium shrink-0">
                      {getInitials(conv.user.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-foreground truncate">{conv.user.name}</p>
                        {conv.unreadCount > 0 && (
                          <span className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">{conv.unreadCount}</span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{conv.lastMessage.content}</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Chat Area */}
          <div className={`col-span-2 flex flex-col ${!selectedUser ? 'hidden md:flex' : 'flex'}`}>
            {selectedUser ? (
              <>
                <div className="p-4 border-b border-border flex items-center gap-3">
                  <button onClick={() => setSelectedUser(null)} className="md:hidden text-muted-foreground">
                    <HiArrowLeft className="h-5 w-5" />
                  </button>
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-sm">
                    {getInitials(selectedUser.name)}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{selectedUser.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{selectedUser.role}</p>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((msg) => {
                    const sender = typeof msg.sender === 'object' ? msg.sender : null;
                    const isMe = sender?._id === user?._id;
                    return (
                      <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                          isMe ? 'bg-primary text-primary-foreground rounded-br-md' : 'bg-muted text-foreground rounded-bl-md'
                        }`}>
                          <p className="text-sm">{msg.content}</p>
                          <p className={`text-xs mt-1 ${isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                            {formatDate(msg.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-4 border-t border-border">
                  <div className="flex gap-2">
                    <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                    <button onClick={sendMessage} disabled={sending || !newMessage.trim()}
                      className="px-4 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover disabled:opacity-50 transition-colors">
                      <HiPaperAirplane className="h-5 w-5 rotate-90" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                Select a conversation to start chatting
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
