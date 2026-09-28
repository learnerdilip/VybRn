/**
 * Typed API functions for every endpoint in the Vyb OpenAPI spec.
 * All authenticated calls use auth: true so the Bearer token is injected
 * automatically by apiClient.
 *
 * Base URL: process.env.EXPO_PUBLIC_API_URL (default http://0.0.0.0:8000)
 */

import { apiRequest } from "../apiClient";

// ---------------------------------------------------------------------------
// Shared types (from OpenAPI schemas)
// ---------------------------------------------------------------------------

export type ApiResponse<T> = { success: boolean; data: T };

export type ProfileDetailItem = { label: string; value: string };
export type ConnectedAccountItem = {
  id: string;
  label: string;
  handle: string;
  connected: boolean;
};

export type UserProfileResponseData = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  name: string;
  initials: string;
  age?: number | null;
  city?: string | null;
  profession?: string | null;
  subtitle: string;
  isFallback: boolean;
  verified: boolean;
  details: ProfileDetailItem[];
  lookingFor: ProfileDetailItem[];
  accounts: ConnectedAccountItem[];
  photos: string[];
};

export type UpdateProfileRequest = {
  firstName?: string | null;
  lastName?: string | null;
  gender?: string | null;
  dob?: string | null;
  heightCm?: number | null;
  city?: string | null;
  religion?: string | null;
  casteImportance?: string | null;
  community?: string | null;
  horoscopeImportance?: string | null;
  birthTime?: string | null;
  birthPlace?: string | null;
  rashi?: string | null;
  nakshatra?: string | null;
  manglik?: string | null;
  motherTongue?: string | null;
  education?: string | null;
  profession?: string | null;
  income?: string | null;
  familyType?: string | null;
  diet?: string | null;
  priorities?: string[] | null;
};

export type UpdatePreferencesRequest = {
  ageMin?: number | null;
  ageMax?: number | null;
  cities?: string[] | null;
  relocate?: string | null;
  education?: string | null;
  career?: string | null;
  religion?: string | null;
  community?: string | null;
  diet?: string | null;
  maritalStatus?: string[] | null;
  children?: string | null;
  income?: string | null;
};

export type PhotoUploadUrlRequest = {
  contentType?: string;
  fileName?: string;
};

export type PhotoUploadUrlResponseData = {
  uploadUrl: string;
  fileUrl: string;
};

export type FaceVerifyRequest = { photoUrl: string };
export type FaceVerifyResponseData = { verified: boolean; confidence: number };

// Journey
export type DimensionCoverageItem = {
  id: string;
  chapter: string;
  short: string;
  coverage: number;
};

export type JourneyStats = {
  built: number;
  confidence: number;
  answered: number;
  minutes: number;
  complete: boolean;
  nextTopics: string[];
  perDimension: DimensionCoverageItem[];
};

export type ActiveTurn = {
  id: string;
  dim: string;
  question: string;
  quickReplies: string[];
};

export type JourneyStateResponseData = {
  stats: JourneyStats;
  activeTurn?: ActiveTurn | null;
  sinceBreak: number;
  isPaused: boolean;
};

export type ChatMessageItem = {
  from: string;
  text: string;
  day: number;
  quickReplies: string[];
  dimensionTag?: string | null;
};

export type ChatMessagesResponseData = { messages: ChatMessageItem[] };

export type ChatTurnStats = {
  built: number;
  confidence: number;
  answered: number;
  minutes: number;
};

export type TraitExtractedSummary = {
  traitKey: string;
  traitLabel: string;
  category: string;
  score: number;
};

export type UnlockedIntroAlert = { id: string; name: string; message: string };

export type SendChatMessageRequest = {
  text: string;
  isTyped?: boolean;
  stream?: boolean;
};

export type SendChatMessageResponseData = {
  message: ChatMessageItem;
  stats: ChatTurnStats;
  unlockedIntroduction?: UnlockedIntroAlert | null;
  newTraitsExtracted: TraitExtractedSummary[];
};

export type DimensionInsightItem = {
  dim: string;
  chapter: string;
  short: string;
  coverage: number;
  summary: string;
  keyMarkers: string[];
};

export type InsightsResponseData = { insights: DimensionInsightItem[] };

export type TraitDetailItem = {
  category: string;
  traitKey: string;
  traitLabel: string;
  score: number;
  confidence: number;
  summary: string;
  evidenceQuote?: string | null;
};

export type TraitsResponseData = { traits: TraitDetailItem[] };

export type SelectTopicRequest = { dimensionId: string };
export type SelectTopicResponseData = {
  message: string;
  activeTurn: ActiveTurn;
};

// Matches
export type IntroductionSummaryItem = {
  id: string;
  name: string;
  age?: number | null;
  city?: string | null;
  profession?: string | null;
  initials?: string | null;
  stars?: number | null;
  score?: number | null;
  status: string;
  unlocked: boolean;
  unlockAt: number;
};

export type IntroductionsResponseData = {
  introductions: IntroductionSummaryItem[];
};

export type MatchDimensionItem = { dim: string; stars: number; detail: string };

export type MatchDetailResponseData = {
  id: string;
  name: string;
  age: number;
  city: string;
  profession: string;
  initials: string;
  intro: string;
  photoUrl?: string | null;
  stars: number;
  score: number;
  status: string;
  dimensions: MatchDimensionItem[];
};

export type MatchActionResponseData = { status: string; message: string };

export type MatchFeedbackRequest = { choice: string; note?: string | null };
export type MatchFeedbackResponseData = {
  message: string;
  confidenceLift: number;
};

// Feed
export type MemberFeedItem = {
  id: string;
  name: string;
  age: number;
  city: string;
  profession: string;
  photo: string;
  alt?: string | null;
  voice: string;
  tags: string[];
  about: string;
  looking: string;
};

export type MemberFeedResponseData = { members: MemberFeedItem[] };

// Plans / subscriptions
export type SubscriptionPlanItem = {
  id: string;
  name: string;
  priceInr: number;
  priceDisplay: string;
  duration: string;
  blurb?: string | null;
  features: string[];
  guaranteed: boolean;
  highlighted: boolean;
};

export type SubscriptionPlansResponseData = {
  plans: SubscriptionPlanItem[];
  guarantee: string;
};

export type CreateCheckoutSessionRequest = {
  planId: string;
  successUrl?: string;
  cancelUrl?: string;
};

export type CreateCheckoutSessionResponseData = {
  sessionId: string;
  checkoutUrl: string;
};

// Notifications / Activity
export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  deepLink?: string | null;
  isRead: boolean;
  createdAt: string;
};

export type NotificationsResponseData = {
  notifications: NotificationItem[];
  unreadCount: number;
};

export type ActivityLogItem = {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
};

export type ActivityLogsResponseData = { activities: ActivityLogItem[] };

// ---------------------------------------------------------------------------
// API functions
// ---------------------------------------------------------------------------

// — Users —

export const usersApi = {
  getMyProfile(): Promise<ApiResponse<UserProfileResponseData>> {
    return apiRequest("/api/v1/users/me", { auth: true });
  },

  updateMyProfile(
    data: UpdateProfileRequest,
  ): Promise<ApiResponse<UserProfileResponseData>> {
    return apiRequest("/api/v1/users/me", {
      method: "PATCH",
      body: data,
      auth: true,
    });
  },

  updatePartnerPreferences(
    data: UpdatePreferencesRequest,
  ): Promise<ApiResponse<UserProfileResponseData>> {
    return apiRequest("/api/v1/users/me/preferences", {
      method: "PATCH",
      body: data,
      auth: true,
    });
  },

  getPhotoUploadUrl(
    data: PhotoUploadUrlRequest = {},
  ): Promise<ApiResponse<PhotoUploadUrlResponseData>> {
    return apiRequest("/api/v1/users/me/photos/upload-url", {
      method: "POST",
      body: data,
      auth: true,
    });
  },

  verifyFace(photoUrl: string): Promise<ApiResponse<FaceVerifyResponseData>> {
    return apiRequest("/api/v1/users/me/verification/verify-face", {
      method: "POST",
      body: { photoUrl } satisfies FaceVerifyRequest,
      auth: true,
    });
  },
};

// — Conversational Journey —

export const journeyApi = {
  getState(): Promise<ApiResponse<JourneyStateResponseData>> {
    return apiRequest("/api/v1/journey/state", { auth: true });
  },

  getMessages(): Promise<ApiResponse<ChatMessagesResponseData>> {
    return apiRequest("/api/v1/journey/messages", { auth: true });
  },

  sendMessage(
    text: string,
    isTyped = true,
  ): Promise<ApiResponse<SendChatMessageResponseData>> {
    return apiRequest("/api/v1/journey/chat/message", {
      method: "POST",
      body: { text, isTyped, stream: false } satisfies SendChatMessageRequest,
      auth: true,
    });
  },

  getTraits(): Promise<ApiResponse<TraitsResponseData>> {
    return apiRequest("/api/v1/journey/traits", { auth: true });
  },

  getInsights(): Promise<ApiResponse<InsightsResponseData>> {
    return apiRequest("/api/v1/journey/insights", { auth: true });
  },

  selectTopic(
    dimensionId: string,
  ): Promise<ApiResponse<SelectTopicResponseData>> {
    return apiRequest("/api/v1/journey/topic/select", {
      method: "POST",
      body: { dimensionId } satisfies SelectTopicRequest,
      auth: true,
    });
  },
};

// — Matches & Introductions —

export const matchesApi = {
  getIntroductions(): Promise<ApiResponse<IntroductionsResponseData>> {
    return apiRequest("/api/v1/matches/introductions", { auth: true });
  },

  getMatchDetail(
    matchId: string,
  ): Promise<ApiResponse<MatchDetailResponseData>> {
    return apiRequest(`/api/v1/matches/${matchId}`, { auth: true });
  },

  requestIntroduction(
    matchId: string,
  ): Promise<ApiResponse<MatchActionResponseData>> {
    return apiRequest(`/api/v1/matches/${matchId}/request`, {
      method: "POST",
      auth: true,
    });
  },

  passIntroduction(
    matchId: string,
  ): Promise<ApiResponse<MatchActionResponseData>> {
    return apiRequest(`/api/v1/matches/${matchId}/pass`, {
      method: "POST",
      auth: true,
    });
  },

  submitFeedback(
    matchId: string,
    data: MatchFeedbackRequest,
  ): Promise<ApiResponse<MatchFeedbackResponseData>> {
    return apiRequest(`/api/v1/matches/${matchId}/feedback`, {
      method: "POST",
      body: data,
      auth: true,
    });
  },
};

// — Member Feed —

export const feedApi = {
  getMemberFeed(): Promise<ApiResponse<MemberFeedResponseData>> {
    return apiRequest("/api/v1/feed", { auth: true });
  },
};

// — Subscriptions & Payments —

export const plansApi = {
  getPlans(): Promise<ApiResponse<SubscriptionPlansResponseData>> {
    return apiRequest("/api/v1/plans");
  },

  createCheckoutSession(
    data: CreateCheckoutSessionRequest,
  ): Promise<ApiResponse<CreateCheckoutSessionResponseData>> {
    return apiRequest("/api/v1/subscriptions/create-checkout-session", {
      method: "POST",
      body: data,
      auth: true,
    });
  },
};

// — Notifications & Activity —

export const notificationsApi = {
  getNotifications(): Promise<ApiResponse<NotificationsResponseData>> {
    return apiRequest("/api/v1/notifications", { auth: true });
  },

  markAllRead(): Promise<ApiResponse<{ message: string }>> {
    return apiRequest("/api/v1/notifications/mark-all-read", {
      method: "POST",
      auth: true,
    });
  },

  getActivityLog(): Promise<ApiResponse<ActivityLogsResponseData>> {
    return apiRequest("/api/v1/activity", { auth: true });
  },
};

// — System —

export const systemApi = {
  health(): Promise<unknown> {
    return apiRequest("/health");
  },
};
