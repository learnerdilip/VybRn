import { feedApi, MemberFeedResponseData } from '../services/api';

export async function fetchMemberFeed(): Promise<MemberFeedResponseData> {
  const res = await feedApi.getMemberFeed();
  return res.data;
}
