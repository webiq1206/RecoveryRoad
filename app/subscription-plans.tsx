import React, { useCallback, useState } from 'react';
import { Alert, Linking, Platform, Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle2, Circle } from 'lucide-react-native';
import { ScreenScrollView } from '../components/ScreenScrollView';
import { LegalDocLinksRow } from '../components/LegalDocLinksRow';
import { PreviewButton, previewStyles as ui } from '../components/PreviewRecoveryUI';
import { useSubscription } from '../providers/SubscriptionProvider';
import { PREMIUM, planSavings, type PlanKey } from '../utils/premiumPlans';

const store = Platform.OS === 'ios' ? 'App Store' : 'Google Play';
const manage = Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions';
const benefits = [
  ['Active trackers', 'One', 'Unlimited'],
  ['My Why', '1 photo, 1 note', 'Unlimited'],
  ['Trend charts', '7 days', 'Full history'],
  ['Workbook', 'First section', 'All 25'],
  ['Guides and prompts', 'Starter set', 'Full library'],
  ['Goals and reminders', 'Basic', 'Custom'],
  ['Daily guidance', 'General', 'Personalized'],
  ['Pattern insights, habit programs and partner tools', 'Not included', 'Included'],
];

export default function SubscriptionPlansScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isPremium, activePremiumDisplay, managementUrl, storePlans, reloadPlans, trialEnd,
    purchaseMutation, restoreMutation, offeringsLoading, storePurchasesReady, purchasesApiKeyConfigured } = useSubscription();
  const [choice, choose] = useState<PlanKey>('annual');
  const ready = Platform.OS !== 'web' && purchasesApiKeyConfigured && storePurchasesReady;
  const busy = purchaseMutation.isPending || restoreMutation.isPending;
  const annual = storePlans.find(p => p.key === 'annual');
  const monthly = storePlans.find(p => p.key === 'monthly');
  const saving = planSavings(annual, monthly);
  const current = choice === 'annual' ? annual ?? monthly : monthly ?? annual;
  const back = () => router.canGoBack() ? router.back() : router.replace('/(tabs)/today');
  useFocusEffect(useCallback(() => {
    if (ready && !isPremium) void reloadPlans();
  }, [ready, isPremium, reloadPlans]));

  const buy = () => {
    if (!current || busy || !ready) return;
    purchaseMutation.mutate(current.fingerprint, {
      onSuccess: () => Alert.alert('Premium is active', 'All recovery tools are available on this device.'),
      onError: (e) => {
        if (e?.message === 'PURCHASE_CANCELLED') return;
        Alert.alert('Check your subscription', e?.message === 'OFFER_CHANGED'
          ? 'The store updated your offer. Check the latest terms before continuing.'
          : 'Check your store subscriptions before trying again. If you already subscribed, use Restore purchases.');
      },
    });
  };
  return <ScreenScrollView style={ui.screen} contentContainerStyle={[ui.content, {paddingTop: insets.top + 12, paddingBottom: insets.bottom + 28}]}>
    <Text accessibilityRole="header" style={ui.caption}>RECOVERYROAD</Text>
    <Text style={[ui.hero,{fontSize:32,lineHeight:38}]}>{isPremium ? 'Your Premium plan' : 'Choose your plan'}</Text>
    <Text style={ui.text}>Free includes daily check-ins, pledges, journaling, milestones, trusted contacts and urgent help. No card required.</Text>
    {isPremium ? <View style={[ui.card,ui.mintCard]}>
      <Text style={ui.section}>{activePremiumDisplay?.label ?? 'Premium'}</Text>
      <Text style={ui.text}>{trialEnd ? 'Trial ends ' + new Date(trialEnd).toLocaleDateString() : activePremiumDisplay?.renewalLine}</Text>
      <PreviewButton testID="subscription-plans-manage-cancel" label={'Manage or cancel in ' + store}
        onPress={() => void Linking.openURL(managementUrl || manage).catch(() => Alert.alert('Open your store subscriptions to manage Premium.'))}/>
    </View> : <>
      <Text style={ui.text}>Premium adds the full workbook, longer trends, personalized guidance and tools for building new routines.</Text>
      {ready && current ? <>
        <View accessibilityRole="radiogroup" style={{gap:12}}>
          {[annual, monthly].map(plan => {
            if (!plan) return null;
            const {key, trial, pkg:{product}} = plan;
            const checked = key === current.key;
            const Icon = checked ? CheckCircle2 : Circle;
            return <Pressable key={key} accessibilityRole="radio" accessibilityState={{checked}}
              onPress={() => choose(key)} disabled={busy}
              style={[ui.card, checked && ui.mintCard, checked && {borderWidth:2,borderColor:'#21664f'}]}>
              <View style={[ui.row,{alignItems:'center'}]}>
                <Icon color="#21664f" size={22}/>
                <Text style={ui.section}>{PREMIUM[key].label}</Text>
                {key === 'annual' && saving > 0 && <Text style={ui.caption}>SAVE {saving}%</Text>}
              </View>
              <Text style={ui.section}>{trial ? '7 days free, then ' : ''}{product.priceString} per {key === 'annual' ? 'year' : 'month'}</Text>
              {key === 'annual' && product.pricePerMonthString && <Text style={ui.small}>Equivalent to {product.pricePerMonthString} per month, billed annually.</Text>}
            </Pressable>;
          })}
        </View>
        <Text style={ui.text}>{current.trial ? 'Your first charge is on day 8. Cancel before the trial ends to avoid it.' : 'Payment starts when you confirm in the store.'} Renews automatically at {current.pkg.product.priceString} per {current.key === 'annual' ? 'year' : 'month'} until canceled. Manage or cancel in {store}.</Text>
        <PreviewButton testID="subscription-plans-upgrade" disabled={busy} onPress={buy}
          label={purchaseMutation.isPending ? 'Checking with the store…' : current.trial ? 'Start my 7-day free trial' : 'Subscribe ' + (current.key === 'annual' ? 'annually' : 'monthly')}/>
      </> : <View style={ui.card}>
        <Text style={ui.text}>{Platform.OS === 'web' ? 'Open the mobile app to see available offers.' :
          offeringsLoading ? 'Checking store prices…' : 'Subscriptions are currently unavailable. You can keep using Free.'}</Text>
        {ready && !offeringsLoading && <PreviewButton quiet label="Check offers again" onPress={()=>void reloadPlans()}/>}
      </View>}
      <PreviewButton quiet label="Continue with Free" disabled={busy} onPress={back}/>
    </>}
    {ready && <PreviewButton quiet label={restoreMutation.isPending ? 'Checking…' : 'Restore purchases'} disabled={busy}
      onPress={()=>restoreMutation.mutate(undefined,{
        onSuccess: r=>Alert.alert(r.restored ? 'Premium restored' : 'No active subscription found', r.restored ? 'Your Premium tools are available.' : 'Check that you are using the original store account.'),
        onError: ()=>Alert.alert('Could not restore purchases','Check your connection and store account.'),
      })}/>}
    <LegalDocLinksRow compact/>
    <View style={ui.card}>
      {[['Features','Free','Premium'], ...benefits].map(([title,free,paid],i)=>
        <View key={title} style={{flexDirection:'row',gap:8,paddingVertical:6,borderBottomWidth:1,borderColor:'#d9e5e2'}}>
          {[title,free,paid].map((label,n)=><Text key={n} style={[ui.small,{flex:n===0?1.4:1,fontWeight:i===0||n===0?'700':'400'}]}>{label}</Text>)}
        </View>)}
      <Text style={ui.small}>You keep access to saved personal entries on this device if you return to Free. Free never requires a trial.</Text>
    </View>
    {isPremium && <PreviewButton quiet label="Done" onPress={back}/>}
  </ScreenScrollView>;
}
