import {
  journeyApi,
  JourneyStateResponseData,
  ChatMessagesResponseData,
  SendChatMessageResponseData,
  TraitsResponseData,
  InsightsResponseData,
  SelectTopicResponseData,
} from "../services/api";

export async function fetchJourneyState(): Promise<JourneyStateResponseData> {
  const res = await journeyApi.getState();
  return res.data;
}

export async function fetchChatMessages(): Promise<ChatMessagesResponseData> {
  const res = await journeyApi.getMessages();
  return res.data;
}

export async function sendChatMessage(
  text: string,
  isTyped = true,
): Promise<SendChatMessageResponseData> {
  const res = await journeyApi.sendMessage(text, isTyped);
  return res.data;
}

export async function sendChatMessageStream(
  text: string,
  onChunk: (chunk: string) => void,
  isTyped = true,
  signal?: AbortSignal,
): Promise<SendChatMessageResponseData> {
  const res = await journeyApi.sendMessageStream(
    text,
    onChunk,
    isTyped,
    signal,
  );
  return res.data;
}

export async function fetchTraits(): Promise<TraitsResponseData> {
  const res = await journeyApi.getTraits();
  return res.data;
}

export async function fetchInsights(): Promise<InsightsResponseData> {
  const res = await journeyApi.getInsights();
  return res.data;
}

export async function selectTopic(
  dimensionId: string,
): Promise<SelectTopicResponseData> {
  const res = await journeyApi.selectTopic(dimensionId);
  return res.data;
}
