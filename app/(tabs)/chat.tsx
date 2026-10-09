import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Phone, Compass } from 'lucide-react-native';
import { TopBar } from '@/components/shell/TopBar';
import { ChatTranscript } from '@/components/chat/ChatTranscript';
import { ChatComposer } from '@/components/chat/ChatComposer';
import { CallSheet } from '@/components/chat/CallSheet';
import { TopicSheet } from '@/components/chat/TopicSheet';
import { ChapterStrip } from '@/components/profile/VybMeter';
import { useJourney } from '@/hooks/useJourney';
import { useDemo } from '@/hooks/useDemo';
import { useIntroductions } from '@/hooks/useIntroductions';
import { matches } from '@/data/matchData';
import { journeyApi } from '@/services/api';
import { authService } from '@/services/authService';
import {
  QUESTIONS_PER_SESSION,
  chapterBridges,
  dimensions,
  followUpTurns,
  introMessages,
  journeyTurns,
  sessionBreakLines,
  welcomeBackLines,
  spokenAnswerFor,
} from '@/data/journeyData';
import { DimensionId, JourneyTurn, ChatMessage } from '@/types/journey';
import { colors } from '@/theme/colors';

const allTurns = [...journeyTurns, ...followUpTurns];
const findTurn = (id: string | null) => allTurns.find((t) => t.id === id) ?? null;
const pick = <T,>(arr: T[], n: number): T => arr[n % arr.length]!;

export default function ChatScreen() {
  const router = useRouter();
  const searchParams = useLocalSearchParams<{ topic?: string }>();
  const topic = searchParams.topic as DimensionId | undefined;

  const journey = useJourney();
  const { state, stats, hydrated } = journey;
  const demo = useDemo();
  const { unlocked } = useIntroductions();

  const [typing, setTyping] = useState(false);
  const [streamingText, setStreamingText] = useState<string | null>(null);
  const [breakPending, setBreakPending] = useState(false);
  const [onCall, setOnCall] = useState(false);
  const [topicOpen, setTopicOpen] = useState(false);
  const [serverQuickReplies, setServerQuickReplies] = useState<string[] | undefined>(undefined);

  const booted = useRef(false);
  const asking = useRef(false);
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
    return () => {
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

  const nudge = (): string | null => {
    const fresh = unlocked.find((i) => i.status === 'new');
    if (fresh && demo.markNudged(`intro-${fresh.id}`)) {
      const m = matches[fresh.id];
      return `While we were talking I found someone. ${m?.name ?? 'Your introduction'} is waiting in Matches, with the full compatibility breakdown.`;
    }
    const fb = demo.state.feedback[0];
    if (fb && demo.markNudged(`feedback-${fb.at}`)) {
      return `Thank you for telling me about ${fb.name}. I've adjusted what I look for — a few more answers and my next shortlist will be sharper.`;
    }
    if (demo.day >= 6 && !demo.plan && demo.markNudged(`trial-${demo.day}`)) {
      return `We're on day ${demo.day} of your seven. I'd like to keep looking for you after this — have a look at the plans when you're ready.`;
    }
    if (demo.day > 1 && demo.markNudged(`day-${demo.day}`)) {
      return `Day ${demo.day}. I kept looking overnight — let's carry on where we stopped.`;
    }
    return null;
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
    booted.current = true;
    if (state.paused) journey.resume();
    if (!state.started) journey.start();
    setBreakPending(false);
    journey.resetBreak();
    push([{ from: 'you', text: "Let's talk about this" }]);
    askDim(topic, 600);
  }, [hydrated, topic]);

  // Main self-healing turn loop
  useEffect(() => {
    if (!hydrated || topic) return;
    if (typing || breakPending || asking.current || state.pendingId) return;

    const answered = Object.values(state.answers);
    const prevDim = answered.length ? answered[answered.length - 1]!.dim : null;
    if (!lastDim.current) lastDim.current = prevDim;

    if (!state.started) {
      if (state.messages.length === 0) {
        booted.current = true;
        push(introMessages.map((text) => ({ from: 'vyb' as const, text })));
      }
      return;
    }

    if (state.messages.length === 0) {
      booted.current = true;
      push([
        {
          from: 'vyb',
          text: stats.answered
            ? 'Last time you gave me the foundations. Now I want the detail — the more we talk, the more certain I get about who fits you.'
            : "I'm Vyb. Every conversation we have makes me more certain about who fits you. Let's begin.",
        },
      ]);
      const opener = nudge();
      if (opener) push([{ from: 'vyb', text: opener }]);
      ask(null, 700);
      return;
    }

    if (state.paused) {
      journey.resume();
      const back = nudge();
      push([{ from: 'vyb', text: back ?? pick(welcomeBackLines, stats.answered) }]);
      ask(lastDim.current, 900);
      return;
    }

    if (state.sinceBreak >= QUESTIONS_PER_SESSION && booted.current) {
      setBreakPending(true);
      return;
    }

    booted.current = true;
    const line = nudge();
    if (line) push([{ from: 'vyb', text: line }]);
    ask(lastDim.current ?? prevDim, 500);
  }, [
    hydrated,
    topic,
    typing,
    breakPending,
    state.pendingId,
    state.paused,
    state.started,
    state.messages.length,
  ]);

  const handleSend = async (text: string, isTyped = true) => {
    if (!text.trim() || typing || streamingText) return;
    const userText = text.trim();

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
          return;
        }
      }
    } catch (err) {
      stopStreamTicker();
      streamAbortController.current = null;
      setStreamingText(null);
      // Backend unavailable or network error — fall through to local turn engine
      console.warn('Journey chat API call failed, falling back to local engine:', err);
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
    : !state.started
      ? ["I'm ready", 'Tell me how you work']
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
