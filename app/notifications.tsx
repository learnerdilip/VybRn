import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Bell, Heart, Sparkles } from 'lucide-react-native';
import { TopBar } from '@/components/shell/TopBar';
import { useDemo } from '@/hooks/useDemo';
import { colors } from '@/theme/colors';
import { notificationsApi } from '@/services/api';
import { authService } from '@/services/authService';

function timeAgo(at: number) {
  const mins = Math.max(1, Math.round((Date.now() - at) / 60000));
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  return `${Math.round(hours / 24)} d ago`;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { state, markAllRead } = useDemo();

  useEffect(() => {
    const t = setTimeout(markAllRead, 900);
    return () => clearTimeout(t);
  }, [markAllRead]);

  useEffect(() => {
    let mounted = true;
    async function sync() {
      try {
        if (!await authService.isAuthenticated()) return;
        notificationsApi.markAllRead().catch(() => {});
      } catch {}
    }
    sync();
    return () => { mounted = false; };
  }, []);

  return (
    <View style={styles.container}>
      <TopBar title="Notifications" backTo="/home" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {state.notifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Bell size={32} color={colors.violet} />
            </View>
            <Text style={styles.emptyTitle}>Nothing yet</Text>
            <Text style={styles.emptySubtitle}>
              Keep chatting with me and I'll let you know the moment an introduction is ready.
            </Text>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push('/chat')}
              style={styles.chatBtn}
            >
              <Text style={styles.chatBtnText}>Chat with Vyb</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.list}>
            {state.notifications.map((n) => {
              const isMatch = n.to?.startsWith('/match');
              return (
                <TouchableOpacity
                  key={n.id}
                  activeOpacity={0.85}
                  disabled={!n.to}
                  onPress={() => {
                    if (n.to) router.push(n.to as any);
                  }}
                  style={[
                    styles.notificationCard,
                    n.read ? styles.cardRead : styles.cardUnread,
                  ]}
                >
                  <View
                    style={[
                      styles.iconCircle,
                      isMatch ? styles.iconMatch : styles.iconSparkle,
                    ]}
                  >
                    {isMatch ? (
                      <Heart size={18} color={colors.coral} />
                    ) : (
                      <Sparkles size={18} color={colors.violet} />
                    )}
                  </View>

                  <View style={styles.cardContent}>
                    <Text style={styles.title}>{n.title}</Text>
                    <Text style={styles.body}>{n.body}</Text>
                    <Text style={styles.time}>{timeAgo(n.at)}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(124, 92, 191, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.foreground,
  },
  emptySubtitle: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
    textAlign: 'center',
    maxWidth: 260,
  },
  chatBtn: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 24,
    backgroundColor: colors.coral,
    shadowColor: colors.coral,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  chatBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.white,
  },
  list: {
    gap: 12,
  },
  notificationCard: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
  },
  cardRead: {
    backgroundColor: colors.card,
    borderColor: colors.border,
  },
  cardUnread: {
    backgroundColor: 'rgba(235, 94, 85, 0.05)',
    borderColor: 'rgba(235, 94, 85, 0.25)',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconMatch: {
    backgroundColor: 'rgba(235, 94, 85, 0.1)',
  },
  iconSparkle: {
    backgroundColor: 'rgba(124, 92, 191, 0.12)',
  },
  cardContent: {
    flex: 1,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '800',
    color: colors.foreground,
  },
  body: {
    marginTop: 3,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textMuted,
  },
  time: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
  },
});
