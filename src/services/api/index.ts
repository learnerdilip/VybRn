/**
 * Typed API functions and models for the Vyb OpenAPI 3.1.0 specification.
 *
 * All authenticated calls use `auth: true` so the Bearer token is injected
 * automatically by apiClient.
 *
 * Base URL: process.env.EXPO_PUBLIC_API_URL (default http://0.0.0.0:8000)
 */

import { apiRequest, apiStreamRequest } from "../apiClient";

// ---------------------------------------------------------------------------
// Standard API Envelope & Validation Schemas
// ---------------------------------------------------------------------------

export type ApiResponse<T> = {
  success: boolean;
  data: T;
};

export type ValidationError = {
  loc: (string | number)[];
  msg: string;
  type: string;
};

export type HTTPValidationError = {
  detail?: ValidationError[];
};

export type MessageData = {
  message: string;
};

// ---------------------------------------------------------------------------
// Authentication Schemas
// ---------------------------------------------------------------------------

export type SendOtpRequest = {
  /** E.164 formatted phone number, e.g. +919876543210 */
  phone: string;
};

export type SendOtpResponseData = {
  message?: string;
  retryAfterSeconds?: number;
};

export type VerifyOtpRequest = {
  phone: string;
  otp: string;
};

export type UserSummary = {
  id: string;
  phone?: string | null;
  email?: string | null;
  authMethod: string;
  isVerified: boolean;
  status: string;
  trialDay: number;
};

export type AuthTokenData = {
  accessToken: string;
  refreshToken: string;
  isNewUser: boolean;
  user: UserSummary;
};

export type RefreshTokenRequest = {
  refreshToken: string;
};

export type RefreshTokenResponseData = {
  accessToken: string;
  tokenType?: string;
};

export type GoogleLoginRequest = {
  idToken: string;
};

export type InstagramLoginRequest = {
  accessToken: string;
};

// ---------------------------------------------------------------------------
// Users & Profile Schemas
// ---------------------------------------------------------------------------

export type ProfileDetailItem = {
  label: string;
  value: string;
};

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
  name?: string;
  initials?: string;
  age?: number | null;
  city?: string | null;
  profession?: string | null;
  subtitle?: string;
  isFallback?: boolean;
  verified?: boolean;
  details?: ProfileDetailItem[];
  lookingFor?: ProfileDetailItem[];
  accounts?: ConnectedAccountItem[];
  photos?: string[];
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

export type FaceVerifyRequest = {
  photoUrl: string;
};

export type FaceVerifyResponseData = {
  verified?: boolean;
  confidence?: number;
};

// ---------------------------------------------------------------------------
// Conversational Journey Schemas
// ---------------------------------------------------------------------------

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
  complete?: boolean;
  nextTopics?: string[];
  perDimension?: DimensionCoverageItem[];
};

export type ActiveTurn = {
  id: string;
  dim: string;
  question: string;
  quickReplies?: string[];
};

export type JourneyStateResponseData = {
  stats: JourneyStats;
  activeTurn?: ActiveTurn | null;
  sinceBreak?: number;
  isPaused?: boolean;
};

export type ChatMessageItem = {
  from: string;
  text: string;
  day?: number;
  quickReplies?: string[];
  dimensionTag?: string | null;
  signalId?: string | null;
  extractedSignalObject?: Record<string, unknown> | null;
  confidenceLevel?: number | null;
};

export type ChatMessagesResponseData = {
  messages?: ChatMessageItem[];
};

export type StartChatResponseData = {
  message: ChatMessageItem;
  conversationId: string;
  turnId: string;
  isNewSession?: boolean;
};

export type InterviewTurnRecord = {
  userId: string;
  conversationId: string;
  turnId: string;
  question: string;
  signalIds?: string[];
  followUpToTurnId?: string | null;
  answer: string;
};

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

export type UnlockedIntroAlert = {
  id: string;
  name: string;
  message: string;
};

export type SendChatMessageRequest = {
  text: string;
  isTyped?: boolean;
  stream?: boolean;
};

export type SendChatMessageResponseData = {
  message: ChatMessageItem;
  stats: ChatTurnStats;
  unlockedIntroduction?: UnlockedIntroAlert | null;
  newTraitsExtracted?: TraitExtractedSummary[];
  signalId?: string | null;
  extractedSignalObject?: Record<string, unknown> | null;
  confidenceLevel?: number | null;
  interviewTurn?: InterviewTurnRecord | null;
  answerStatus?: string | null;
  isFollowUp?: boolean;
  nextSignalId?: string | null;
};

export type DimensionInsightItem = {
  dim: string;
  chapter: string;
  short: string;
  coverage: number;
  summary: string;
  keyMarkers?: string[];
};

export type InsightsResponseData = {
  insights?: DimensionInsightItem[];
};

export type TraitDetailItem = {
  category: string;
  traitKey: string;
  traitLabel: string;
  score: number;
  confidence: number;
  summary: string;
  evidenceQuote?: string | null;
};

export type TraitsResponseData = {
  traits?: TraitDetailItem[];
};

// ---------------------------------------------------------------------------
// Social Scrapes Schemas
// ---------------------------------------------------------------------------

export type SocialPlatformEnum = "instagram" | "linkedin";

export type ScrapeStatusEnum =
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "invalid_handle";

export type TriggerScrapeRequest = {
  platform: SocialPlatformEnum;
  handle?: string | null;
  email?: string | null;
};

export type ScrapeJobResponse = {
  id: string;
  userId: string;
  platform: SocialPlatformEnum;
  handle: string;
  status: ScrapeStatusEnum;
  celeryTaskId?: string | null;
  createdAt: string;
};

export type ScrapeDetailResponse = {
  id: string;
  userId: string;
  platform: SocialPlatformEnum;
  handle: string;
  status: ScrapeStatusEnum;
  scrapedData?: Record<string, unknown> | null;
  errorMessage?: string | null;
  celeryTaskId?: string | null;
  createdAt: string;
  updatedAt: string;
};

// ---------------------------------------------------------------------------
// Subscriptions & Payments Schemas
// ---------------------------------------------------------------------------

export type SubscriptionPlanItem = {
  id: string;
  name: string;
  priceInr: number;
  priceDisplay: string;
  duration: string;
  blurb?: string | null;
  features?: string[];
  guaranteed?: boolean;
  highlighted?: boolean;
};

export type SubscriptionPlansResponseData = {
  plans?: SubscriptionPlanItem[];
  guarantee?: string;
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

// ---------------------------------------------------------------------------
// Notifications & Activity Schemas
// ---------------------------------------------------------------------------

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  deepLink?: string | null;
  isRead?: boolean;
  createdAt: string;
};

export type NotificationsResponseData = {
  notifications?: NotificationItem[];
  unreadCount?: number;
};

export type ActivityLogItem = {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
};

export type ActivityLogsResponseData = {
  activities?: ActivityLogItem[];
};

// ---------------------------------------------------------------------------
// Client Compatibility / Extensions (Matches & Feed UI support)
// ---------------------------------------------------------------------------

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

export type MatchDimensionItem = {
  dim: string;
  stars: number;
  detail: string;
};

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

export type MatchActionResponseData = {
  status: string;
  message: string;
};

export type MatchFeedbackRequest = {
  choice: string;
  note?: string | null;
};

export type MatchFeedbackResponseData = {
  message: string;
  confidenceLift: number;
};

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

export type MemberFeedResponseData = {
  members: MemberFeedItem[];
};

// ---------------------------------------------------------------------------
// API Client Functions (Matching OpenAPI 3.1.0 Operations)
// ---------------------------------------------------------------------------

// — Authentication —

export const authApi = {
  /**
   * Send OTP code via SMS.
   * POST /api/v1/auth/phone/send-otp
   */
  sendPhoneOtp(
    data: SendOtpRequest,
  ): Promise<ApiResponse<SendOtpResponseData>> {
    return apiRequest("/api/v1/auth/phone/send-otp", {
      method: "POST",
      body: data,
    });
  },

  /**
   * Verify OTP code and authenticate user.
   * POST /api/v1/auth/phone/verify-otp
   */
  verifyPhoneOtp(data: VerifyOtpRequest): Promise<ApiResponse<AuthTokenData>> {
    return apiRequest("/api/v1/auth/phone/verify-otp", {
      method: "POST",
      body: data,
    });
  },

  /**
   * Refresh expired JWT access token.
   * POST /api/v1/auth/refresh-token
   */
  refreshAccessToken(
    data: RefreshTokenRequest,
  ): Promise<ApiResponse<RefreshTokenResponseData>> {
    return apiRequest("/api/v1/auth/refresh-token", {
      method: "POST",
      body: data,
    });
  },

  /**
   * Authenticate with Google Sign-In.
   * POST /api/v1/auth/google
   */
  googleLogin(data: GoogleLoginRequest): Promise<ApiResponse<AuthTokenData>> {
    return apiRequest("/api/v1/auth/google", {
      method: "POST",
      body: data,
    });
  },

  /**
   * Authenticate with Instagram Sign-In.
   * POST /api/v1/auth/instagram
   */
  instagramLogin(
    data: InstagramLoginRequest,
  ): Promise<ApiResponse<AuthTokenData>> {
    return apiRequest("/api/v1/auth/instagram", {
      method: "POST",
      body: data,
    });
  },
};

// — Users —

export const usersApi = {
  /**
   * Get authenticated user's complete profile.
   * GET /api/v1/users/me
   */
  getMyProfile(): Promise<ApiResponse<UserProfileResponseData>> {
    return apiRequest("/api/v1/users/me", { auth: true });
  },

  /**
   * Update authenticated user's personal details.
   * PATCH /api/v1/users/me
   */
  updateMyProfile(
    data: UpdateProfileRequest,
  ): Promise<ApiResponse<UserProfileResponseData>> {
    return apiRequest("/api/v1/users/me", {
      method: "PATCH",
      body: data,
      auth: true,
    });
  },

  /**
   * Update partner preferences and must-haves.
   * PATCH /api/v1/users/me/preferences
   */
  updatePartnerPreferences(
    data: UpdatePreferencesRequest,
  ): Promise<ApiResponse<UserProfileResponseData>> {
    return apiRequest("/api/v1/users/me/preferences", {
      method: "PATCH",
      body: data,
      auth: true,
    });
  },

  /**
   * Generate pre-signed S3 upload URL for photos.
   * POST /api/v1/users/me/photos/upload-url
   */
  getPhotoUploadUrl(
    data: PhotoUploadUrlRequest = {},
  ): Promise<ApiResponse<PhotoUploadUrlResponseData>> {
    return apiRequest("/api/v1/users/me/photos/upload-url", {
      method: "POST",
      body: data,
      auth: true,
    });
  },

  /**
   * Submit KYC selfie photo for blue badge verification.
   * POST /api/v1/users/me/verification/verify-face
   */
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
  /**
   * Get conversational progress, metrics, and active question.
   * GET /api/v1/journey/state
   */
  getState(): Promise<ApiResponse<JourneyStateResponseData>> {
    return apiRequest("/api/v1/journey/state", { auth: true });
  },

  /**
   * Fetch conversational message history with quick-replies (read-only).
   * GET /api/v1/journey/messages
   */
  getMessages(): Promise<ApiResponse<ChatMessagesResponseData>> {
    return apiRequest("/api/v1/journey/messages", { auth: true });
  },

  /**
   * Start a new chat session with a personalized LLM-generated Vyb greeting.
   * POST /api/v1/journey/chat/start
   */
  startChat(): Promise<ApiResponse<StartChatResponseData>> {
    return apiRequest("/api/v1/journey/chat/start", {
      method: "POST",
      auth: true,
    });
  },

  /**
   * Execute LangGraph chat turn (supports JSON and SSE streaming).
   * POST /api/v1/journey/chat/message
   */
  sendMessage(
    text: string,
    isTyped = true,
    stream = false,
  ): Promise<ApiResponse<SendChatMessageResponseData>> {
    return apiRequest("/api/v1/journey/chat/message", {
      method: "POST",
      body: { text, isTyped, stream } satisfies SendChatMessageRequest,
      auth: true,
    });
  },

  /**
   * Execute LangGraph chat turn with real-time token/text streaming.
   * POST /api/v1/journey/chat/message
   */
  sendMessageStream(
    text: string,
    onChunk: (chunk: string) => void,
    isTyped = true,
    signal?: AbortSignal,
  ): Promise<ApiResponse<SendChatMessageResponseData>> {
    return apiStreamRequest<SendChatMessageResponseData>(
      "/api/v1/journey/chat/message",
      {
        method: "POST",
        body: { text, isTyped, stream: true } satisfies SendChatMessageRequest,
        auth: true,
        signal,
        onChunk,
      },
    ).then((result) => {
      const data: SendChatMessageResponseData = result.data ?? {
        message: {
          from: "vyb",
          text: result.fullText,
        },
        stats: {
          built: 0,
          confidence: 0,
          answered: 0,
          minutes: 0,
        },
      };
      if (!data.message.text && result.fullText) {
        data.message.text = result.fullText;
      }
      return {
        success: true,
        data,
      };
    });
  },

  /**
   * Fetch structured psychological and relational traits extracted by Vyb.
   * GET /api/v1/journey/traits
   */
  getTraits(): Promise<ApiResponse<TraitsResponseData>> {
    return apiRequest("/api/v1/journey/traits", { auth: true });
  },

  /**
   * Fetch qualitative 'What Vyb Understands About You' summaries across 10 areas.
   * GET /api/v1/journey/insights
   */
  getInsights(): Promise<ApiResponse<InsightsResponseData>> {
    return apiRequest("/api/v1/journey/insights", { auth: true });
  },
};

// — Social Scrapes —

export const socialScrapesApi = {
  /**
   * Enqueue a social media scrape job.
   * POST /api/v1/social-scrapes
   */
  triggerScrape(
    data: TriggerScrapeRequest,
  ): Promise<ApiResponse<ScrapeJobResponse>> {
    return apiRequest("/api/v1/social-scrapes", {
      method: "POST",
      body: data,
      auth: true,
    });
  },

  /**
   * List all scrape jobs for the current user.
   * GET /api/v1/social-scrapes
   */
  listScrapes(params?: {
    platform?: SocialPlatformEnum;
    limit?: number;
  }): Promise<ApiResponse<ScrapeJobResponse[]>> {
    const query = new URLSearchParams();
    if (params?.platform) query.set("platform", params.platform);
    if (params?.limit !== undefined) query.set("limit", String(params.limit));
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return apiRequest(`/api/v1/social-scrapes${suffix}`, { auth: true });
  },

  /**
   * Get a single scrape record including scraped data.
   * GET /api/v1/social-scrapes/{scrape_id}
   */
  getScrape(scrapeId: string): Promise<ApiResponse<ScrapeDetailResponse>> {
    return apiRequest(`/api/v1/social-scrapes/${scrapeId}`, { auth: true });
  },
};

// — Subscriptions & Payments —

export const plansApi = {
  /**
   * Get membership plans and guarantee details.
   * GET /api/v1/plans
   */
  getPlans(): Promise<ApiResponse<SubscriptionPlansResponseData>> {
    return apiRequest("/api/v1/plans");
  },

  /**
   * Create Stripe Checkout Session for subscription purchase or trial conversion.
   * POST /api/v1/subscriptions/create-checkout-session
   */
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
  /**
   * Get user notifications and unread count.
   * GET /api/v1/notifications
   */
  getNotifications(): Promise<ApiResponse<NotificationsResponseData>> {
    return apiRequest("/api/v1/notifications", { auth: true });
  },

  /**
   * Mark all user notifications as read.
   * POST /api/v1/notifications/mark-all-read
   */
  markAllRead(): Promise<ApiResponse<MessageData>> {
    return apiRequest("/api/v1/notifications/mark-all-read", {
      method: "POST",
      auth: true,
    });
  },

  /**
   * Get recent activity log events for home feed.
   * GET /api/v1/activity
   */
  getActivityLog(): Promise<ApiResponse<ActivityLogsResponseData>> {
    return apiRequest("/api/v1/activity", { auth: true });
  },
};

// — System —

export const systemApi = {
  /**
   * Service health check.
   * GET /health
   */
  health(): Promise<unknown> {
    return apiRequest("/health");
  },
};

// — Matches & Introductions (Client UI support) —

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

// — Member Feed (Client UI support) —

export const feedApi = {
  getMemberFeed(): Promise<ApiResponse<MemberFeedResponseData>> {
    return apiRequest("/api/v1/feed", { auth: true });
  },
};
