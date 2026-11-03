import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useChat, type Message } from '@/src/context/ChatContext';
import { Colors } from '@/src/theme/colors';

const QUICK_PROMPTS = [
  { emoji: '📷', label: 'Camera won\'t record' },
  { emoji: '🔇', label: 'No audio from mic' },
  { emoji: '🎬', label: 'Premiere media offline' },
  { emoji: '🌐', label: 'Can\'t access shared drive' },
  { emoji: '🖥️', label: 'No video on monitor' },
  { emoji: '📡', label: 'PTZ not responding' },
  { emoji: '📶', label: 'Network/WiFi issue' },
  { emoji: '🎥', label: 'Camera blurry/out of focus' },
];

function TypingIndicator() {
  const dots = [useRef(new Animated.Value(0.3)).current, useRef(new Animated.Value(0.3)).current, useRef(new Animated.Value(0.3)).current];

  useEffect(() => {
    const animations = dots.map((dot, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 200),
          Animated.timing(dot, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0.3, duration: 400, useNativeDriver: true }),
        ]),
      ),
    );
    animations.forEach((a) => a.start());
    return () => animations.forEach((a) => a.stop());
  }, [dots]);

  return (
    <View style={styles.typingContainer}>
      <View style={styles.assistantAvatar}>
        <Text style={styles.avatarText}>TV</Text>
      </View>
      <View style={styles.typingBubble}>
        <View style={styles.dotsRow}>
          {dots.map((opacity, i) => (
            <Animated.View key={i} style={[styles.dot, { opacity }]} />
          ))}
        </View>
      </View>
    </View>
  );
}

function ChatBubble({ message, onRetry }: { message: Message; onRetry?: () => void }) {
  const isUser = message.role === 'user';
  const isError = message.isError;

  return (
    <View style={[styles.bubbleRow, isUser ? styles.bubbleRowUser : styles.bubbleRowAssistant]}>
      {!isUser && (
        <View style={styles.assistantAvatar}>
          <Text style={styles.avatarText}>TV</Text>
        </View>
      )}
      <Pressable
        onPress={isError ? onRetry : undefined}
        style={[
          styles.bubble,
          isUser ? styles.userBubble : styles.assistantBubble,
          isError && styles.errorBubble,
        ]}
      >
        <Text style={[styles.bubbleText, isUser && styles.userBubbleText]}>
          {message.content}
        </Text>
        {isError && (
          <Text style={styles.retryText}>Tap to retry</Text>
        )}
      </Pressable>
    </View>
  );
}

export default function ChatScreen() {
  const { messages, isLoading, sendMessage, startNewSession, retryLastMessage } = useChat();
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const insets = useSafeAreaInsets();

  const scrollToBottom = useCallback(() => {
    if ((messages?.length ?? 0) > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd?.({ animated: true }), 100);
    }
  }, [messages?.length]);

  useEffect(() => {
    scrollToBottom();
  }, [messages?.length, isLoading, scrollToBottom]);

  const handleSend = useCallback(async () => {
    const text = inputText.trim();
    if (!text || isLoading) return;
    setInputText('');
    if (Platform.OS !== 'web') {
      Haptics.impactAsync?.(Haptics.ImpactFeedbackStyle.Light);
    }
    await sendMessage(text);
  }, [inputText, isLoading, sendMessage]);

  const handleChipPress = useCallback(async (label: string) => {
    if (isLoading) return;
    if (Platform.OS !== 'web') {
      Haptics.impactAsync?.(Haptics.ImpactFeedbackStyle.Light);
    }
    await sendMessage(label);
  }, [isLoading, sendMessage]);

  const handleNewChat = useCallback(async () => {
    await startNewSession();
  }, [startNewSession]);

  const renderWelcome = () => (
    <View style={styles.welcomeContainer}>
      <Text style={styles.welcomeEmoji}>🦅</Text>
      <Text style={styles.welcomeTitle}>Welcome to HCC TV Assistant!</Text>
      <Text style={styles.welcomeText}>
        Ask me about cameras, audio, Premiere Pro, shared drives, or any technical issue.
      </Text>
      <Text style={styles.welcomeHint}>Tap a quick button below or type your question.</Text>
    </View>
  );

  const renderItem = useCallback(
    ({ item }: { item: Message }) => (
      <ChatBubble message={item} onRetry={item.isError ? retryLastMessage : undefined} />
    ),
    [retryLastMessage],
  );

  const isEmpty = (messages?.length ?? 0) === 0;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>HCC TV Assistant 🦅</Text>
          <Pressable
            onPress={handleNewChat}
            style={styles.newChatBtn}
            accessibilityLabel="Start new chat"
          >
            <Ionicons name="add-circle-outline" size={28} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      {/* Messages */}
      <View style={styles.messagesArea}>
        {isEmpty ? (
          renderWelcome()
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages ?? []}
            renderItem={renderItem}
            keyExtractor={(item) => item?.id ?? Math.random().toString()}
            contentContainerStyle={styles.messagesList}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={isLoading ? <TypingIndicator /> : null}
          />
        )}
      </View>

      {/* Quick Prompts */}
      <View style={styles.chipsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
          {QUICK_PROMPTS.map((p) => (
            <Pressable
              key={p.label}
              style={({ pressed }) => [
                styles.chip,
                pressed && styles.chipPressed,
              ]}
              onPress={() => handleChipPress(`${p.emoji} ${p.label}`)}
              accessibilityLabel={p.label}
            >
              <Text style={styles.chipText}>{p.emoji} {p.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Input */}
      <View style={[styles.inputContainer, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Ask a question..."
          placeholderTextColor={Colors.textMuted}
          multiline
          maxLength={2000}
          onSubmitEditing={handleSend}
          returnKeyType="send"
          blurOnSubmit
        />
        <Pressable
          onPress={handleSend}
          style={[
            styles.sendBtn,
            (!inputText.trim() || isLoading) && styles.sendBtnDisabled,
          ]}
          disabled={!inputText.trim() || isLoading}
          accessibilityLabel="Send message"
        >
          <Ionicons name="arrow-up" size={22} color="#FFFFFF" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  newChatBtn: { padding: 4 },
  messagesArea: { flex: 1 },
  messagesList: { padding: 16, paddingBottom: 8 },
  bubbleRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-end' },
  bubbleRowUser: { justifyContent: 'flex-end' },
  bubbleRowAssistant: { justifyContent: 'flex-start' },
  assistantAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  avatarText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  userBubble: {
    backgroundColor: Colors.accent,
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  errorBubble: { backgroundColor: Colors.errorBg },
  bubbleText: { fontSize: 15, lineHeight: 22, color: Colors.text },
  userBubbleText: { color: Colors.text },
  retryText: { fontSize: 12, color: Colors.error, marginTop: 4, fontWeight: '600' },
  typingContainer: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 12, paddingHorizontal: 16 },
  typingBubble: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  dotsRow: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.textMuted },
  chipsContainer: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
  },
  chipsScroll: { paddingHorizontal: 12, gap: 8 },
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 4,
  },
  chipPressed: { backgroundColor: '#E8F0FE', transform: [{ scale: 0.96 }] },
  chipText: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 8,
  },
  textInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
    color: Colors.text,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: { backgroundColor: Colors.tabInactive },
  welcomeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  welcomeEmoji: { fontSize: 56, marginBottom: 16 },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 15,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 4,
  },
  welcomeHint: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
