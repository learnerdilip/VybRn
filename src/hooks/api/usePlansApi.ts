import { useCallback, useState } from 'react';
import { useQuery, QueryResult } from '@/lib/useQuery';
import { fetchPlans, createCheckoutSession as repoCreate } from '@/repositories/plansRepository';
import type { SubscriptionPlansResponseData, CreateCheckoutSessionResponseData } from '@/services/api';

export function usePlansApi(): QueryResult<SubscriptionPlansResponseData> {
  return useQuery(() => fetchPlans());
}

export function useCheckout() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createSession = useCallback(async (
    planId: string,
    successUrl?: string,
    cancelUrl?: string
  ): Promise<CreateCheckoutSessionResponseData | null> => {
    setLoading(true);
    setError(null);
    try {
      return await repoCreate({
        planId,
        successUrl: successUrl ?? 'https://vybmatch.ai/success',
        cancelUrl: cancelUrl ?? 'https://vybmatch.ai/cancel',
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Checkout failed');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { createSession, loading, error };
}
