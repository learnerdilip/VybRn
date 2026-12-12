import { NativeModules, Platform, TurboModuleRegistry } from "react-native";
import type * as GoogleSigninPkg from "@react-native-google-signin/google-signin";

type GoogleSigninModule = typeof GoogleSigninPkg;

export type GoogleSignInResult =
  | {
      cancelled: true;
    }
  | {
      cancelled: false;
      idToken: string;
      user: {
        email: string;
        firstName?: string;
        lastName?: string;
        photo?: string;
      };
    };

let configured = false;
let cachedModule: GoogleSigninModule | null = null;

/**
 * Checks whether the native RNGoogleSignin module is registered in the running
 * binary without triggering `TurboModuleRegistry.getEnforcing(...)`'s Invariant Violation.
 */
function hasNativeGoogleSignInModule(): boolean {
  if (Platform.OS === "web") return false;
  return Boolean(
    TurboModuleRegistry.get("RNGoogleSignin") ?? NativeModules.RNGoogleSignin,
  );
}

/**
 * Lazily loads `@react-native-google-signin/google-signin` only if the native
 * module is actually present in the binary.
 */
function loadGoogleSignInModule(): GoogleSigninModule {
  if (cachedModule) return cachedModule;

  if (!hasNativeGoogleSignInModule()) {
    throw new Error(
      "Google Sign-In is not available in this app binary (RNGoogleSignin is missing). Open the freshly built 'Vyb.ai' (com.vyb.ai) native Android build from `npm run android` — Expo Go and older APKs (com.vybairn) do not include this module.",
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  cachedModule =
    require("@react-native-google-signin/google-signin") as GoogleSigninModule;
  return cachedModule;
}

/**
 * Configures @react-native-google-signin/google-signin once using the Web Client ID
 * from EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID.
 *
 * On Android, `webClientId` MUST be the OAuth 2.0 Web application Client ID from
 * Google Cloud Console (not the Android Client ID) so Google returns an `idToken`
 * that the backend can verify at POST /api/v1/auth/google.
 */
export function configureGoogleSignIn(): void {
  if (configured || Platform.OS === "web") return;

  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim();
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim();

  if (!webClientId || webClientId.startsWith("YOUR_")) {
    throw new Error(
      "Missing EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in .env. Set it to your Google Cloud Web OAuth Client ID.",
    );
  }

  const { GoogleSignin } = loadGoogleSignInModule();
  GoogleSignin.configure({
    webClientId,
    ...(iosClientId ? { iosClientId } : {}),
    offlineAccess: false,
  });

  configured = true;
}

/**
 * Triggers native Google Sign-In and returns the Google `idToken` + basic user info.
 */
export async function signInWithGoogle(): Promise<GoogleSignInResult> {
  if (Platform.OS === "web") {
    throw new Error(
      "Native Google Sign-In is only supported on Android and iOS builds.",
    );
  }

  const {
    GoogleSignin,
    isCancelledResponse,
    isErrorWithCode,
    isSuccessResponse,
    statusCodes,
  } = loadGoogleSignInModule();

  configureGoogleSignIn();

  try {
    if (Platform.OS === "android") {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });
    }

    const response = await GoogleSignin.signIn();

    if (isCancelledResponse(response)) {
      return { cancelled: true };
    }

    if (!isSuccessResponse(response)) {
      return { cancelled: true };
    }

    let idToken = response.data.idToken;
    if (!idToken) {
      const tokens = await GoogleSignin.getTokens();
      idToken = tokens.idToken;
    }

    if (!idToken) {
      throw new Error(
        "Google Sign-In did not return an ID token. Verify EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is set to your Web OAuth Client ID.",
      );
    }

    const { email, givenName, familyName, photo } = response.data.user;

    return {
      cancelled: false,
      idToken,
      user: {
        email,
        firstName: givenName ?? undefined,
        lastName: familyName ?? undefined,
        photo: photo ?? undefined,
      },
    };
  } catch (error) {
    if (isErrorWithCode(error)) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        return { cancelled: true };
      }
      if (error.code === statusCodes.IN_PROGRESS) {
        throw new Error("Google Sign-In is already in progress.");
      }
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new Error(
          "Google Play Services is unavailable or needs to be updated on this device.",
        );
      }
      if (error.code === "10" || error.code === "DEVELOPER_ERROR") {
        throw new Error(
          "Google Sign-In configuration error (code 10). Confirm your Android OAuth Client ID matches package com.vyb.ai and your signing SHA-1, and that EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is the Web Client ID.",
        );
      }
    }
    throw error;
  }
}

/**
 * Signs out of Google Sign-In if a previous Google session exists so the account
 * picker is shown again on next login. Never throws.
 */
export async function signOutGoogle(): Promise<void> {
  if (Platform.OS === "web" || !hasNativeGoogleSignInModule()) return;
  try {
    const { GoogleSignin } = loadGoogleSignInModule();
    if (GoogleSignin.hasPreviousSignIn()) {
      await GoogleSignin.signOut();
    }
  } catch {
    // Ignore if sign-out fails during logout
  }
}
