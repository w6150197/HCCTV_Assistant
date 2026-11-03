import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useChat, type SessionPreview } from '@/src/context/ChatContext';
import { Colors } from '@/src/theme/colors';

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }) + ' \u00B7 ' + d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function HistoryScreen() {
  const { sessions, deleteSession, startNewSession } = useChat();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Refresh on focus (state is always fresh from context, but this triggers re-render)
  useFocusEffect(
    useCallback(() => {
      // sessions are already synced via context
    }, []),
  );

  const handleDelete = useCallback(
    (id: string) => {
      if (Platform.OS === 'web') {
        if (confirm('Delete this conversation?')) {
          deleteSession(id);
        }
      } else {
        Alert.alert('Delete Conversation', 'Are you sure?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: () => deleteSession(id) },
        ]);
      }
    },
    [deleteSession],
  );

  const handleNewChat = useCallback(async () => {
    await startNewSession();
    router.push('/tabs/chat');
  }, [startNewSession, router]);

  const renderItem = useCallback(
    ({ item }: { item: SessionPreview }) => (
      <Pressable
        style={({ pressed }) => [styles.sessionCard, pressed && styles.sessionCardPressed]}
        onPress={() => router.push(`/session/${item.id}`)}
      >
        <View style={styles.sessionInfo}>
          <Text style={styles.sessionDate}>{formatDate(item.createdAt)}</Text>
          <Text style={styles.sessionPreview} numberOfLines={1}>
            {item.preview}
          </Text>
          <Text style={styles.sessionCount}>{item.messageCount} messages</Text>
        </View>
        <View style={styles.sessionActions}>
          <Pressable
            onPress={() => handleDelete(item.id)}
            style={styles.deleteBtn}
            accessibilityLabel="Delete conversation"
            hitSlop={8}
          >
            <Ionicons name="trash-outline" size={20} color={Colors.error} />
          </Pressable>
          <Ionicons name="chevron-forward" size={20} color={Colors.tabInactive} />
        </View>
      </Pressable>
    ),
    [handleDelete, router],
  );

  const isEmpty = (sessions?.length ?? 0) === 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.headerTitle}>Chat History</Text>
        <Pressable onPress={handleNewChat} style={styles.newChatHeaderBtn} accessibilityLabel="New chat">
          <Ionicons name="add-circle-outline" size={28} color="#FFFFFF" />
        </Pressable>
      </View>

      {isEmpty ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="chatbubbles-outline" size={64} color={Colors.tabInactive} />
          <Text style={styles.emptyTitle}>No conversations yet</Text>
          <Text style={styles.emptyText}>Start chatting to see your history here!</Text>
          <Pressable style={styles.startBtn} onPress={handleNewChat}>
            <Text style={styles.startBtnText}>Start Chatting</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={sessions ?? []}
          renderItem={renderItem}
          keyExtractor={(item) => item?.id ?? Math.random().toString()}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  newChatHeaderBtn: { padding: 4 },
  list: { padding: 16, gap: 10 },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  sessionCardPressed: { opacity: 0.8 },
  sessionInfo: { flex: 1 },
  sessionDate: { fontSize: 12, color: Colors.textMuted, marginBottom: 4 },
  sessionPreview: { fontSize: 15, color: Colors.text, fontWeight: '500', marginBottom: 2 },
  sessionCount: { fontSize: 12, color: Colors.textMuted },
  sessionActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  deleteBtn: { padding: 4 },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: 24,
  },
  startBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 24,
  },
  startBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
