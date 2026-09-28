import { useCallback, useState } from 'react';
import { useQuery, QueryResult } from '@/lib/useQuery';
import { getStoredTokens } from '@/services/apiClient';
import {
  fetchMyProfile,
  updateMyProfile as repoUpdateMyProfile,
  updateMyPreferences as repoUpdateMyPreferences,
} from '@/repositories/userRepository';
import type { UserProfileResponseData, UpdateProfileRequest, UpdatePreferencesRequest } from '@/services/api';

export function useUserProfile(): QueryResult<UserProfileResponseData> {
  return useQuery(async () => {
    const tokens = await getStoredTokens();
    if (!tokens) return null as unknown as UserProfileResponseData;
    return fetchMyProfile();
  });
}

export function useUpdateProfile() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = useCallback(async (data: UpdateProfileRequest): Promise<UserProfileResponseData | null> => {
    setLoading(true);
    setError(null);
    try {
      return await repoUpdateMyProfile(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { update, loading, error };
}

export function useUpdatePreferences() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = useCallback(async (data: UpdatePreferencesRequest): Promise<UserProfileResponseData | null> => {
    setLoading(true);
    setError(null);
    try {
      return await repoUpdateMyPreferences(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { update, loading, error };
}
