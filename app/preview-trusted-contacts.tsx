import React from 'react';
import { Stack } from 'expo-router';
import ConnectionHub from './(tabs)/connection/ConnectionHub';

export default function PreviewTrustedContacts() {
  return <><Stack.Screen options={{ title: 'Trusted contacts' }} /><ConnectionHub /></>;
}
