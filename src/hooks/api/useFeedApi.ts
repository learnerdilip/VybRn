import { useQuery, QueryResult } from '@/lib/useQuery';
import { getStoredTokens } from '@/services/apiClient';
import { fetchMemberFeed } from '@/repositories/feedRepository';
import type { MemberFeedResponseData } from '@/services/api';

export function useMemberFeedApi(): QueryResult<MemberFeedResponseData> {
  return useQuery(async () => {
    const tokens = await getStoredTokens();
    if (!tokens) return null as unknown as MemberFeedResponseData;
    return fetchMemberFeed();
  });
}
