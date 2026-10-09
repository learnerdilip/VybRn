import { useCallback, useState } from "react";
import { useQuery, QueryResult } from "@/lib/useQuery";
import { getStoredTokens } from "@/services/apiClient";
import {
  fetchJourneyState,
  fetchChatMessages,
  sendChatMessage as repoSendMessage,
  sendChatMessageStream as repoSendMessageStream,
  fetchTraits,
  fetchInsights,
  selectTopic as repoSelectTopic,
} from "@/repositories/journeyRepository";
import type {
  JourneyStateResponseData,
  ChatMessagesResponseData,
  SendChatMessageResponseData,
  TraitsResponseData,
  InsightsResponseData,
  SelectTopicResponseData,
} from "@/services/api";

export function useJourneyState(): QueryResult<JourneyStateResponseData> {
  return useQuery(async () => {
    const tokens = await getStoredTokens();
    if (!tokens) return null as unknown as JourneyStateResponseData;
    return fetchJourneyState();
  });
}

export function useChatMessages(): QueryResult<ChatMessagesResponseData> {
  return useQuery(async () => {
    const tokens = await getStoredTokens();
    if (!tokens) return null as unknown as ChatMessagesResponseData;
    return fetchChatMessages();
  });
}

export function useSendMessage() {
  const [loading, setLoading] = useState(false);
  const [streamingText, setStreamingText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(
    async (
      text: string,
      isTyped = true,
      onChunk?: (chunk: string) => void,
      signal?: AbortSignal,
    ): Promise<SendChatMessageResponseData | null> => {
      setLoading(true);
      setStreamingText(null);
      setError(null);
      try {
        if (onChunk) {
          return await repoSendMessageStream(
            text,
            (chunk) => {
              setStreamingText((prev) => (prev ?? "") + chunk);
              onChunk(chunk);
            },
            isTyped,
            signal,
          );
        }
        return await repoSendMessage(text, isTyped);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Send failed");
        return null;
      } finally {
        setLoading(false);
        setStreamingText(null);
      }
    },
    [],
  );

  return { send, loading, streamingText, error };
}

export function useSelectTopic() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const select = useCallback(
    async (dimensionId: string): Promise<SelectTopicResponseData | null> => {
      setLoading(true);
      setError(null);
      try {
        return await repoSelectTopic(dimensionId);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Select failed");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return { select, loading, error };
}

export function useTraits(): QueryResult<TraitsResponseData> {
  return useQuery(async () => {
    const tokens = await getStoredTokens();
    if (!tokens) return null as unknown as TraitsResponseData;
    return fetchTraits();
  });
}

export function useInsights(): QueryResult<InsightsResponseData> {
  return useQuery(async () => {
    const tokens = await getStoredTokens();
    if (!tokens) return null as unknown as InsightsResponseData;
    return fetchInsights();
  });
}
