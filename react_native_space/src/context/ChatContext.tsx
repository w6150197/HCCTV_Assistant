import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { chatControllerChat } from '@/src/api/generated/api';
import { getErrorMessage } from '@/src/api/customFetch';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isError?: boolean;
}

export interface SessionPreview {
  id: string;
  createdAt: string;
  preview: string;
  messageCount: number;
}

interface ChatContextType {
  currentSessionId: string;
  messages: Message[];
  sessions: SessionPreview[];
  isLoading: boolean;
  sendMessage: (text: string) => Promise<void>;
  startNewSession: () => Promise<void>;
  loadSession: (id: string) => Promise<Message[]>;
  continueSession: (id: string) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
  retryLastMessage: () => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const SESSIONS_INDEX_KEY = 'hcctv_sessions_index';
const SESSION_PREFIX = 'hcctv_session_';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [currentSessionId, setCurrentSessionId] = useState<string>(generateId());
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessions, setSessions] = useState<SessionPreview[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesRef = useRef<Message[]>([]);
  const currentSessionIdRef = useRef(currentSessionId);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    currentSessionIdRef.current = currentSessionId;
  }, [currentSessionId]);

  // Load sessions index on mount
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(SESSIONS_INDEX_KEY);
        if (raw) {
          setSessions(JSON.parse(raw) ?? []);
        }
      } catch { /* ignore */ }
    })();
  }, []);

  const persistSession = useCallback(async (sessionId: string, msgs: Message[]) => {
    if (msgs.length === 0) return;
    try {
      await AsyncStorage.setItem(SESSION_PREFIX + sessionId, JSON.stringify(msgs));
      const firstUserMsg = msgs.find((m) => m.role === 'user');
      const preview: SessionPreview = {
        id: sessionId,
        createdAt: msgs[0]?.timestamp ?? new Date().toISOString(),
        preview: firstUserMsg?.content ?? 'New conversation',
        messageCount: msgs.length,
      };
      const raw = await AsyncStorage.getItem(SESSIONS_INDEX_KEY);
      const existingSessions: SessionPreview[] = raw ? JSON.parse(raw) ?? [] : [];
      const idx = existingSessions.findIndex((s) => s.id === sessionId);
      if (idx >= 0) {
        existingSessions[idx] = preview;
      } else {
        existingSessions.unshift(preview);
      }
      await AsyncStorage.setItem(SESSIONS_INDEX_KEY, JSON.stringify(existingSessions));
      setSessions(existingSessions);
    } catch { /* ignore */ }
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const currentMsgs = [...messagesRef.current, userMsg];
    setMessages(currentMsgs);
    setIsLoading(true);

    try {
      const apiMessages = currentMsgs
        .filter((m) => !m.isError)
        .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

      const result = await chatControllerChat({ messages: apiMessages });

      const assistantMsg: Message = {
        id: generateId(),
        role: 'assistant',
        content: result?.reply ?? 'Sorry, I could not generate a response.',
        timestamp: new Date().toISOString(),
      };

      const updatedMsgs = [...currentMsgs, assistantMsg];
      setMessages(updatedMsgs);
      await persistSession(currentSessionIdRef.current, updatedMsgs);
    } catch (e) {
      const errorMsg: Message = {
        id: generateId(),
        role: 'assistant',
        content: getErrorMessage(e, 'Something went wrong. Tap to retry.'),
        timestamp: new Date().toISOString(),
        isError: true,
      };
      const updatedMsgs = [...currentMsgs, errorMsg];
      setMessages(updatedMsgs);
    } finally {
      setIsLoading(false);
    }
  }, [persistSession]);

  const retryLastMessage = useCallback(async () => {
    const lastUserIdx = [...messagesRef.current].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIdx < 0) return;
    const actualIdx = messagesRef.current.length - 1 - lastUserIdx;
    const lastUserMsg = messagesRef.current[actualIdx];
    // Remove error messages after last user msg
    const msgsWithoutErrors = messagesRef.current.slice(0, actualIdx);
    setMessages(msgsWithoutErrors);
    messagesRef.current = msgsWithoutErrors;
    await sendMessage(lastUserMsg?.content ?? '');
  }, [sendMessage]);

  const startNewSession = useCallback(async () => {
    if (messagesRef.current.length > 0) {
      await persistSession(currentSessionIdRef.current, messagesRef.current);
    }
    const newId = generateId();
    setCurrentSessionId(newId);
    setMessages([]);
  }, [persistSession]);

  const loadSession = useCallback(async (id: string): Promise<Message[]> => {
    try {
      const raw = await AsyncStorage.getItem(SESSION_PREFIX + id);
      if (raw) {
        return JSON.parse(raw) ?? [];
      }
    } catch { /* ignore */ }
    return [];
  }, []);

  const continueSession = useCallback(async (id: string) => {
    if (messagesRef.current.length > 0) {
      await persistSession(currentSessionIdRef.current, messagesRef.current);
    }
    const msgs = await loadSession(id);
    setCurrentSessionId(id);
    setMessages(msgs);
  }, [loadSession, persistSession]);

  const deleteSession = useCallback(async (id: string) => {
    try {
      await AsyncStorage.removeItem(SESSION_PREFIX + id);
      const raw = await AsyncStorage.getItem(SESSIONS_INDEX_KEY);
      const existing: SessionPreview[] = raw ? JSON.parse(raw) ?? [] : [];
      const updated = existing.filter((s) => s.id !== id);
      await AsyncStorage.setItem(SESSIONS_INDEX_KEY, JSON.stringify(updated));
      setSessions(updated);
    } catch { /* ignore */ }
  }, []);

  return (
    <ChatContext.Provider
      value={{
        currentSessionId,
        messages,
        sessions,
        isLoading,
        sendMessage,
        startNewSession,
        loadSession,
        continueSession,
        deleteSession,
        retryLastMessage,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat(): ChatContextType {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return ctx;
}
