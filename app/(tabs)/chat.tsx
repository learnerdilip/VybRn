import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  AppState,
} from 'react-native';
import { useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Phone, Compass } from 'lucide-react-native';
import { TopBar } from '@/components/shell/TopBar';
import { ChatTranscript } from '@/components/chat/ChatTranscript';
import { ChatComposer } from '@/components/chat/ChatComposer';
import { CallSheet } from '@/components/chat/CallSheet';
import { TopicSheet } from '@/components/chat/TopicSheet';
import { ChapterStrip } from '@/components/profile/VybMeter';
import { useJourney } from '@/hooks/useJourney';
import { useDemo } from '@/hooks/useDemo';
import { journeyApi, ChatMessageItem } from '@/services/api';
import { journeyService } from '@/services/journeyService';
import { authService } from '@/services/authService';
import {
  QUESTIONS_PER_SESSION,
  chapterBridges,
  followUpTurns,
  journeyTurns,
  spokenAnswerFor,
} from '@/data/journeyData';
import { DimensionId, ChatMessage } from '@/types/journey';
import { colors } from '@/theme/colors';

const allTurns = [...journeyTurns, ...followUpTurns];
const findTurn = (id: string | null) => allTurns.find((t) => t.id === id) ?? null;
const RETURNING_SESSION_THRESHOLD_MS = 30 * 60 * 1000;

const mapServerMessage = (
  m: ChatMessageItem,
  fallbackDay?: number,
): ChatMessage => ({
  from: m.from === 'you' || m.from === 'user' ? 'you' : 'vyb',
  text: m.text,
  day: m.day ?? fallbackDay,
});

export default function ChatScreen() {
  const searchParams = useLocalSearchParams<{ topic?: string }>();
  const topic = searchParams.topic as DimensionId | undefined;

  const journey = useJourney();
  const { state, hydrated } = journey;
  const demo = useDemo();

  const [typing, setTyping] = useState(false);
  const [streamingText, setStreamingText] = useState<string | null>(null);
  const [breakPending, setBreakPending] = useState(false);
  const [onCall, setOnCall] = useState(false);
  const [topicOpen, setTopicOpen] = useState(false);
  const [serverQuickReplies, setServerQuickReplies] = useState<string[] | undefined>(undefined);

  const asking = useRef(false);
  const isMountedRef = useRef(true);
  const sendingRef = useRef(false);
  const loadingMessagesRef = useRef(false);
  const startingSessionRef = useRef(false);
  const interactionSeqRef = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const lastDim = useRef<string | null>(null);
  const streamAbortController = useRef<AbortController | null>(null);
  const targetStreamTextRef = useRef('');
  const displayedStreamLengthRef = useRef(0);
  const streamTickerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopStreamTicker = () => {
    if (streamTickerRef.current) {
      clearInterval(streamTickerRef.current);
      streamTickerRef.current = null;
    }
  };

  const startStreamTicker = () => {
    if (streamTickerRef.current) return;
    streamTickerRef.current = setInterval(() => {
      const target = targetStreamTextRef.current;
      const currentLen = displayedStreamLengthRef.current;
      const diff = target.length - currentLen;

      if (diff > 0) {
        let step = 1;
        if (diff > 50) step = 5;
        else if (diff > 20) step = 3;
        else if (diff > 8) step = 2;
        else step = 1;

        const nextLen = Math.min(target.length, currentLen + step);
        displayedStreamLengthRef.current = nextLen;
        setStreamingText(target.slice(0, nextLen));
      }
    }, 22);
  };

  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      timers.current.forEach(clearTimeout);
      timers.current = [];
      asking.current = false;
      streamAbortController.current?.abort();
      stopStreamTicker();
    };
  }, []);

  const currentTurn = findTurn(state.pendingId);

  const push = (msgs: ChatMessage[]) => {
    journey.pushMessages(msgs.map((m) => ({ ...m, day: demo.day })));
  };

  const ask = (previousDim: string | null, delay = 900) => {
    asking.current = true;
    setTyping(true);
    later(() => {
      const nextTurn = journey.nextTurn();
      setTyping(false);
      asking.current = false;
      if (!nextTurn) return;

      const msgs: ChatMessage[] = [];
      const isFollow = nextTurn.id.startsWith('f-');
      if (!isFollow && nextTurn.dim !== previousDim) {
        msgs.push({ from: 'vyb', text: chapterBridges[nextTurn.dim] });
      }
      msgs.push({ from: 'vyb', text: nextTurn.question });
      push(msgs);
      journey.setPending(nextTurn.id);
      lastDim.current = nextTurn.dim;
    }, delay);
  };

  const askDim = (dim: DimensionId, delay = 800) => {
    asking.current = true;
    setTyping(true);
    later(() => {
      setTyping(false);
      asking.current = false;
      const answers = journey.state.answers;
      const turn =
        journeyTurns.find((t) => t.dim === dim && !answers[t.id]) ??
        journeyTurns.filter((t) => t.dim === dim).slice(-1)[0] ??
        null;
      if (!turn) return;
      push([
        { from: 'vyb', text: chapterBridges[dim] },
        { from: 'vyb', text: turn.question },
      ]);
      journey.setPending(turn.id);
      lastDim.current = dim;
    }, delay);
  };

  // Topic parameter
  useEffect(() => {
    if (!hydrated || !topic) return;
    if (state.paused) journey.resume();
    if (!state.started) journey.start();
    setBreakPending(false);
    journey.resetBreak();
    push([{ from: 'you', text: "Let's talk about this" }]);
    askDim(topic, 600);
  }, [hydrated, topic]);

  // Fetch conversation history on open, and start a new/returning session when needed
  const syncAndStartSession = useCallback(async () => {
    if (!hydrated || topic) return;
    if (
      sendingRef.current ||
      startingSessionRef.current ||
      loadingMessagesRef.current
    ) {
      return;
    }

    const seq = interactionSeqRef.current;
    loadingMessagesRef.current = true;
    let showedTyping = false;

    try {
      if (!(await authService.isAuthenticated())) return;

      // 1. On chat screen open, call GET /api/v1/journey/messages (read-only)
      const res = await journeyApi.getMessages();
      if (!isMountedRef.current || interactionSeqRef.current !== seq) return;

      const serverMessages = Array.isArray(res.data?.messages)
        ? res.data.messages
        : [];
      const mapped = serverMessages.map((m) => mapServerMessage(m));
      journey.setMessages(mapped);

      const lastMsg = serverMessages[serverMessages.length - 1];
      const replies = lastMsg?.quickReplies;
      setServerQuickReplies(replies && replies.length > 0 ? replies : undefined);

      if (mapped.length > 0) {
        journey.setPending('api-turn');
      }

      // 2. If data.messages.length === 0 (or when opening a returning session),
      // show "Vyb is typing…" and call POST /api/v1/journey/chat/start, then append data.message.
      const currentState = journeyService.getState();
      const isNewDay =
        currentState.lastSessionDay !== undefined &&
        demo.day > currentState.lastSessionDay;
      const isStaleSession =
        currentState.lastSessionAt === undefined ||
        Date.now() - currentState.lastSessionAt >= RETURNING_SESSION_THRESHOLD_MS;
      const isReturningSession =
        serverMessages.length > 0 &&
        (currentState.paused || isNewDay || isStaleSession);

      if (serverMessages.length === 0 || isReturningSession) {
        if (currentState.paused) {
          journey.resume();
        }

        startingSessionRef.current = true;
        showedTyping = true;
        setTyping(true);

        const startRes = await journeyApi.startChat();
        if (!isMountedRef.current || interactionSeqRef.current !== seq) return;

        const startMessage = startRes.data?.message;
        if (startMessage?.text) {
          journey.pushMessages([mapServerMessage(startMessage, demo.day)]);

          const startReplies = startMessage.quickReplies;
          setServerQuickReplies(
            startReplies && startReplies.length > 0 ? startReplies : undefined,
          );
          journey.setPending('api-turn');
        }

        journey.touchSession(demo.day);
      } else {
        journey.touchSession(demo.day);
      }
    } catch (err) {
      console.warn('Failed to fetch or start journey chat session:', err);
    } finally {
      loadingMessagesRef.current = false;
      startingSessionRef.current = false;
      if (isMountedRef.current && showedTyping && !sendingRef.current) {
        setTyping(false);
      }
    }
  }, [
    hydrated,
    topic,
    demo.day,
    journey.setMessages,
    journey.pushMessages,
    journey.setPending,
    journey.resume,
    journey.touchSession,
  ]);

  useFocusEffect(
    useCallback(() => {
      syncAndStartSession();

      let appState = AppState.currentState;
      const subscription = AppState.addEventListener('change', (nextState) => {
        if (appState.match(/inactive|background/) && nextState === 'active') {
          syncAndStartSession();
        }
        appState = nextState;
      });

      return () => {
        subscription.remove();
      };
    }, [syncAndStartSession]),
  );

  const handleSend = async (text: string, isTyped = true) => {
    if (!text.trim() || typing || streamingText) return;
    const userText = text.trim();
    interactionSeqRef.current += 1;
    sendingRef.current = true;
    journey.touchSession(demo.day);

    // Optimistically show user message
    push([{ from: 'you', text: userText }]);
    setServerQuickReplies(undefined);

    if (!state.started) {
      journey.start();
    }
    if (breakPending) {
      setBreakPending(false);
      journey.resetBreak();
    }

    setTyping(true);
    setStreamingText(null);
    targetStreamTextRef.current = '';
    displayedStreamLengthRef.current = 0;
    stopStreamTicker();

    // 1. Try sending to the backend API with streaming enabled (POST /api/v1/journey/chat/message)
    try {
      if (await authService.isAuthenticated()) {
        const controller = new AbortController();
        streamAbortController.current = controller;

        startStreamTicker();

        const res = await journeyApi.sendMessageStream(
          userText,
          (chunk) => {
            targetStreamTextRef.current += chunk;
            setTyping(false);
          },
          isTyped,
          controller.signal,
        );

        streamAbortController.current = null;

        const finalText = res.data?.message?.text || targetStreamTextRef.current;
        targetStreamTextRef.current = finalText;

        // Drain any remaining characters smoothly
        await new Promise<void>((resolveDrain) => {
          const checkDrain = setInterval(() => {
            if (displayedStreamLengthRef.current >= targetStreamTextRef.current.length) {
              clearInterval(checkDrain);
              resolveDrain();
            }
          }, 25);
          setTimeout(() => {
            clearInterval(checkDrain);
            resolveDrain();
          }, 450);
        });

        stopStreamTicker();
        setStreamingText(null);
        setTyping(false);

        if (finalText) {
          push([
            {
              from: 'vyb',
              text: finalText,
              day: res.data?.message?.day ?? demo.day,
            },
          ]);

          if (res.data?.message?.quickReplies && res.data.message.quickReplies.length > 0) {
            setServerQuickReplies(res.data.message.quickReplies);
          }

          if (res.data?.unlockedIntroduction) {
            demo.notify({
              title: `Introduction ready: ${res.data.unlockedIntroduction.name}`,
              body: res.data.unlockedIntroduction.message,
              to: `/match/${res.data.unlockedIntroduction.id}`,
            });
          }

          if (currentTurn) {
            journey.recordAnswer(currentTurn.id, userText, isTyped ? 3 : 1);
          }
          journey.setPending('api-turn');
          journey.touchSession(demo.day);
          sendingRef.current = false;
          return;
        }
      }
    } catch (err) {
      stopStreamTicker();
      streamAbortController.current = null;
      setStreamingText(null);
      // Backend unavailable or network error — fall through to local turn engine
      console.warn('Journey chat API call failed, falling back to local engine:', err);
    } finally {
      sendingRef.current = false;
    }

    // 2. Local turn engine fallback
    if (!currentTurn) {
      later(() => {
        setTyping(false);
        ask(lastDim.current, 400);
      }, 600);
      return;
    }

    // Answer the current turn locally
    const turn = currentTurn;
    journey.recordAnswer(turn.id, userText, 3);
    journey.clearPending();

    later(() => {
      setTyping(false);
      const ack = spokenAnswerFor(turn, userText.length);
      push([{ from: 'vyb', text: ack }]);

      if (journey.state.sinceBreak >= QUESTIONS_PER_SESSION) {
        setBreakPending(true);
      } else {
        ask(turn.dim, 800);
      }
    }, 850);
  };

  const handlePickOption = (option: string) => {
    handleSend(option, false);
  };

  const options = breakPending
    ? ['Keep going', 'Take a break']
    : serverQuickReplies ?? currentTurn?.quickReplies;

  return (
    <View style={styles.container}>
      <TopBar
        title="Vyb Chat"
        right={
          <View style={styles.headerRight}>
            <TouchableOpacity
              onPress={() => setTopicOpen(true)}
              style={styles.iconBtn}
            >
              <Compass size={18} color={colors.foreground} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setOnCall(true)}
              style={[styles.iconBtn, styles.callBtn]}
            >
              <Phone size={16} color={colors.white} />
            </TouchableOpacity>
          </View>
        }
      />

      <ChapterStrip />

      <View style={styles.chatArea}>
        <ChatTranscript
          messages={state.messages}
          isTyping={typing}
          typingLabel="Vyb is typing…"
          streamingText={streamingText}
        />

        <ChatComposer
          options={options}
          onSend={handleSend}
          onPickOption={handlePickOption}
          disabled={typing || !!streamingText}
          placeholder={breakPending ? 'Keep talking or pause?' : 'Message Vyb...'}
        />
      </View>

      <CallSheet
        visible={onCall}
        onClose={() => setOnCall(false)}
        currentTurn={currentTurn}
        onAnswer={handleSend}
      />

      <TopicSheet
        visible={topicOpen}
        onClose={() => setTopicOpen(false)}
        onPickDimension={(dimId) => {
          setTopicOpen(false);
          askDim(dimId, 400);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callBtn: {
    backgroundColor: colors.coral,
  },
  chatArea: {
    flex: 1,
    paddingBottom: 95,
  },
});
