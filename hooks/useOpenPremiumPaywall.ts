import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useSubscription } from '../providers/SubscriptionProvider';

// All feature gates use the same plan selector, including when billing is offline.
export function useOpenPremiumPaywall() {
  const router = useRouter();
  const { isPremium, storePurchasesReady, purchasesApiKeyConfigured } = useSubscription();
  const openPremiumPaywall = useCallback(async () => {
    if (!isPremium) router.navigate('/subscription-plans');
    return isPremium;
  }, [isPremium, router]);
  return { openPremiumPaywall, isPremium, storePurchasesReady, purchasesApiKeyConfigured };
}
