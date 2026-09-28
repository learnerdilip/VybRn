import { useCallback, useState } from 'react';
import { useQuery, QueryResult } from '@/lib/useQuery';
import { getStoredTokens } from '@/services/apiClient';
import {
  fetchIntroductions,
  fetchMatchDetail,
  requestIntroduction as repoRequest,
  passIntroduction as repoPass,
  submitMatchFeedback as repoFeedback,
} from '@/repositories/matchRepository';
import type {
  IntroductionsResponseData,
  MatchDetailResponseData,
  MatchActionResponseData,
  MatchFeedbackRequest,
  MatchFeedbackResponseData,
} from '@/services/api';

export function useIntroductionsApi(): QueryResult<IntroductionsResponseData> {
  return useQuery(async () => {
    const tokens = await getStoredTokens();
    if (!tokens) return null as unknown as IntroductionsResponseData;
    return fetchIntroductions();
  });
}

export function useMatchDetailApi(matchId: string): QueryResult<MatchDetailResponseData> {
  return useQuery(async () => {
    const tokens = await getStoredTokens();
    if (!tokens) return null as unknown as MatchDetailResponseData;
    return fetchMatchDetail(matchId);
  }, [matchId]);
}

export function useMatchActions() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback(async (matchId: string): Promise<MatchActionResponseData | null> => {
    setLoading(true);
    setError(null);
    try { return await repoRequest(matchId); }
    catch (e) { setError(e instanceof Error ? e.message : 'Action failed'); return null; }
    finally { setLoading(false); }
  }, []);

  const pass = useCallback(async (matchId: string): Promise<MatchActionResponseData | null> => {
    setLoading(true);
    setError(null);
    try { return await repoPass(matchId); }
    catch (e) { setError(e instanceof Error ? e.message : 'Action failed'); return null; }
    finally { setLoading(false); }
  }, []);

  const submitFeedback = useCallback(async (
    matchId: string,
    data: MatchFeedbackRequest
  ): Promise<MatchFeedbackResponseData | null> => {
    setLoading(true);
    setError(null);
    try { return await repoFeedback(matchId, data); }
    catch (e) { setError(e instanceof Error ? e.message : 'Feedback failed'); return null; }
    finally { setLoading(false); }
  }, []);

  return { request, pass, submitFeedback, loading, error };
}
