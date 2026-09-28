/**
 * Authentication service — phone OTP flow + token management.
 * Mirrors the backend endpoints:
 *   POST /api/v1/auth/phone/send-otp
 *   POST /api/v1/auth/phone/verify-otp
 *   POST /api/v1/auth/refresh-token
 */

import {
  apiRequest,
  storeTokens,
  clearTokens,
  getStoredTokens,
  AuthTokens,
} from "./apiClient";

// ---------------------------------------------------------------------------
// Request / response shapes (matching the OpenAPI spec)
// ---------------------------------------------------------------------------

export type SendOtpRequest = { phone: string };

export type SendOtpResponse = {
  success: boolean;
  data: {
    message: string;
    retryAfterSeconds: number;
  };
};

export type VerifyOtpRequest = { phone: string; otp: string };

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

export type VerifyOtpResponse = {
  success: boolean;
  data: AuthTokenData;
};

export type RefreshTokenResponse = {
  success: boolean;
  data: {
    accessToken: string;
    tokenType: string;
  };
};

// ---------------------------------------------------------------------------
// Auth Service
// ---------------------------------------------------------------------------

class AuthService {
  /**
   * Send OTP to a phone number (E.164 format, e.g. +919876543210).
   */
  async sendOtp(phone: string): Promise<SendOtpResponse> {
    return apiRequest<SendOtpResponse>("/api/v1/auth/phone/send-otp", {
      method: "POST",
      body: { phone } satisfies SendOtpRequest,
    });
  }

  /**
   * Verify OTP. Stores the returned tokens on success.
   */
  async verifyOtp(phone: string, otp: string): Promise<VerifyOtpResponse> {
    const result = await apiRequest<VerifyOtpResponse>(
      "/api/v1/auth/phone/verify-otp",
      {
        method: "POST",
        body: { phone, otp } satisfies VerifyOtpRequest,
      },
    );

    // Persist tokens so all subsequent authenticated calls can use them
    await storeTokens({
      accessToken: result.data.accessToken,
      refreshToken: result.data.refreshToken,
    });

    return result;
  }

  /**
   * Refresh the access token using the stored refresh token.
   */
  async refreshAccessToken(): Promise<string | null> {
    const tokens = await getStoredTokens();
    if (!tokens?.refreshToken) return null;

    try {
      const result = await apiRequest<RefreshTokenResponse>(
        "/api/v1/auth/refresh-token",
        {
          method: "POST",
          body: { refreshToken: tokens.refreshToken },
        },
      );
      const newTokens: AuthTokens = {
        accessToken: result.data.accessToken,
        refreshToken: tokens.refreshToken, // refresh token itself doesn't rotate here
      };
      await storeTokens(newTokens);
      return result.data.accessToken;
    } catch {
      return null;
    }
  }

  /** Remove stored tokens (logout). */
  async logout(): Promise<void> {
    await clearTokens();
  }

  /** True if an access token is currently stored. */
  async isAuthenticated(): Promise<boolean> {
    const tokens = await getStoredTokens();
    return !!tokens?.accessToken;
  }
}

export const authService = new AuthService();
