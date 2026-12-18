import React from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';

export default function LegacyLibraryRoute() {
  const { view } = useLocalSearchParams<{ view?: string }>();
  return <Redirect href={view === 'workbook' ? '/preview-guided-exercises' : '/preview-journal-entries'} />;
}
