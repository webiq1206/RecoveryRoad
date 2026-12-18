import React, { type ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { RecoveryArt } from './RecoveryArt';
import { previewStyles as ui } from './PreviewRecoveryUI';

export function RecoveryWelcomeHero({ label, title, children, immersive = false }: { label: string; title: string; children?: ReactNode; immersive?: boolean }) {
  return <LinearGradient colors={['#101F48', '#293386', '#36518D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, immersive && styles.immersive]}>
    <RecoveryArt scene="horizon" large={immersive} />
    {immersive ? <>
      <View pointerEvents="none" style={styles.artShade} />
      <View style={styles.brand}>
        <Image source={require('../assets/images/app-icon.png')} style={styles.brandIcon} accessible={false} />
        <Text style={styles.brandName}>{label}</Text>
      </View>
      <View style={styles.welcomeBody}>
        <Text accessibilityRole="header" style={[ui.hero, styles.title, styles.centerTitle]}>{title}</Text>
        {children}
      </View>
    </> : <>
      <Text style={[ui.caption, styles.label]}>{label}</Text>
      <Text accessibilityRole="header" style={[ui.hero, styles.title]}>{title}</Text>
      {children}
    </>}
  </LinearGradient>;
}

const styles = StyleSheet.create({
  hero: { borderRadius: 26, overflow: 'hidden', padding: 22, gap: 14 },
  immersive: { flexGrow: 1, minHeight: 460, paddingTop: 26, paddingHorizontal: 18, paddingBottom: 24, gap: 0, borderRadius: 28 },
  artShade: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(13, 24, 59, 0.32)' },
  brand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  brandIcon: { width: 42, height: 42, borderRadius: 11 },
  brandName: { color: '#FFFFFF', fontSize: 21, lineHeight: 27, fontWeight: '800', textAlign: 'center' },
  welcomeBody: { flexGrow: 1, width: '100%', maxWidth: 360, alignSelf: 'center', justifyContent: 'center', gap: 13, paddingVertical: 30 },
  centerTitle: { textAlign: 'center' },
  label: { color: '#B8CCFF' },
  title: { color: '#FFFFFF', fontSize: 35, lineHeight: 42, maxWidth: '100%' },
});
