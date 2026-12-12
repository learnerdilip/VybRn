/**
 * Authentication service — phone OTP + Google Sign-In + token management.
 * Mirrors the backend endpoints in OpenAPI 3.1.0:
 *   POST /api/v1/auth/phone/send-otp
 *   POST /api/v1/auth/phone/verify-otp
 *   POST /api/v1/auth/google
 *   POST /api/v1/auth/refresh-token
 */

import {
  storeTokens,
  clearTokens,
  getStoredTokens,
  AuthTokens,
} from "./apiClient";
import {
  authApi,
  ApiResponse,
  SendOtpRequest,
  SendOtpResponseData,
  VerifyOtpRequest,
  GoogleLoginRequest,
  AuthTokenData,
  UserSummary,
  RefreshTokenRequest,
  RefreshTokenResponseData,
} from "./api";
import { signOutGoogle } from "./googleAuth";

// ---------------------------------------------------------------------------
// Re-export OpenAPI request / response types for auth callers
// ---------------------------------------------------------------------------

export type {
  SendOtpRequest,
  SendOtpResponseData,
  VerifyOtpRequest,
  GoogleLoginRequest,
  AuthTokenData,
  UserSummary,
  RefreshTokenRequest,
  RefreshTokenResponseData,
};

export type SendOtpResponse = ApiResponse<SendOtpResponseData>;
export type VerifyOtpResponse = ApiResponse<AuthTokenData>;
export type GoogleLoginResponse = ApiResponse<AuthTokenData>;
export type RefreshTokenResponse = ApiResponse<RefreshTokenResponseData>;

// ---------------------------------------------------------------------------
// Auth Service
// ---------------------------------------------------------------------------

class AuthService {
  /**
   * Send OTP to a phone number (E.164 format, e.g. +919876543210).
   */
  async sendOtp(phone: string): Promise<SendOtpResponse> {
    return authApi.sendPhoneOtp({ phone });
  }

  /**
   * Verify OTP. Stores the returned tokens on success.
   */
  async verifyOtp(phone: string, otp: string): Promise<VerifyOtpResponse> {
    const result = await authApi.verifyPhoneOtp({ phone, otp });

    // Persist tokens so all subsequent authenticated calls can use them
    await storeTokens({
      accessToken: result.data.accessToken,
      refreshToken: result.data.refreshToken,
    });

    return result;
  }

  /**
   * Authenticate with a Google ID token via POST /api/v1/auth/google.
   * Stores the returned Vyb JWT tokens on success.
   */
  async googleLogin(idToken: string): Promise<GoogleLoginResponse> {
    const result = await authApi.googleLogin({ idToken });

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
      const result = await authApi.refreshAccessToken({
        refreshToken: tokens.refreshToken,
      });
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
    await signOutGoogle();
    await clearTokens();
  }

  /** True if an access token is currently stored. */
  async isAuthenticated(): Promise<boolean> {
    const tokens = await getStoredTokens();
    return !!tokens?.accessToken;
  }
}

export const authService = new AuthService();
