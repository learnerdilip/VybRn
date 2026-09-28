import {
  matchesApi,
  IntroductionsResponseData,
  MatchDetailResponseData,
  MatchActionResponseData,
  MatchFeedbackRequest,
  MatchFeedbackResponseData,
} from '../services/api';

export async function fetchIntroductions(): Promise<IntroductionsResponseData> {
  const res = await matchesApi.getIntroductions();
  return res.data;
}

export async function fetchMatchDetail(matchId: string): Promise<MatchDetailResponseData> {
  const res = await matchesApi.getMatchDetail(matchId);
  return res.data;
}

export async function requestIntroduction(matchId: string): Promise<MatchActionResponseData> {
  const res = await matchesApi.requestIntroduction(matchId);
  return res.data;
}

export async function passIntroduction(matchId: string): Promise<MatchActionResponseData> {
  const res = await matchesApi.passIntroduction(matchId);
  return res.data;
}

export async function submitMatchFeedback(
  matchId: string,
  data: MatchFeedbackRequest
): Promise<MatchFeedbackResponseData> {
  const res = await matchesApi.submitFeedback(matchId, data);
  return res.data;
}
