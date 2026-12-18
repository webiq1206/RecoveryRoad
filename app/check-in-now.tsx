import React from 'react';
import { Redirect } from 'expo-router';

// Old bookmarks and reminders open the one supported Daily Check-in.
export default function LegacyCheckIn() {
  return <Redirect href={{ pathname: '/quick-check-in', params: { from: 'today' } }} />;
}
