import React from 'react';
import { Redirect } from 'expo-router';

// The former Detailed Check-in analytics have been retired.
export default function LegacyCheckInReport() {
  return <Redirect href='/(tabs)/progress' />;
}
