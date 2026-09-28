import {
  plansApi,
  SubscriptionPlansResponseData,
  CreateCheckoutSessionRequest,
  CreateCheckoutSessionResponseData,
} from '../services/api';

export async function fetchPlans(): Promise<SubscriptionPlansResponseData> {
  const res = await plansApi.getPlans();
  return res.data;
}

export async function createCheckoutSession(
  data: CreateCheckoutSessionRequest
): Promise<CreateCheckoutSessionResponseData> {
  const res = await plansApi.createCheckoutSession(data);
  return res.data;
}
