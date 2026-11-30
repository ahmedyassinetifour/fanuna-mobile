import { useEffect, useMemo, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { useFonts, ReadexPro_400Regular, ReadexPro_500Medium, ReadexPro_700Bold } from '@expo-google-fonts/readex-pro';
import * as SplashScreen from 'expo-splash-screen';
import { bootstrap, signOut, store, useAppDispatch, useShop } from '../store';
import { useColors } from '../theme';
import { Loading } from '../components/ui';

void SplashScreen.preventAutoHideAsync();
let boot: Promise<void> | undefined;
function Root() {
  const state = useShop(s => ({ ready: s.ready, dark: s.dark, session: s.session })); const c = useColors(); const dispatch = useAppDispatch();
  const [fonts, fontError] = useFonts({ ReadexPro_400Regular, ReadexPro_500Medium, ReadexPro_700Bold });
  const screenOptions = useMemo(() => ({ headerShown: false, contentStyle: { backgroundColor: c.background }, animation: 'slide_from_right' as const }), [c]);
  useEffect(() => { boot ||= bootstrap(); }, []);
  useEffect(() => { if ((fonts || fontError) && state.ready) void SplashScreen.hideAsync(); }, [fonts, fontError, state.ready]);
  useEffect(() => {
    if (!state.session) return;
    let expiry = 0;
    try { expiry = JSON.parse(atob(state.session.token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000; } catch { dispatch(signOut()); return; }
    const duration = expiry - Date.now();
    if (duration <= 0) { dispatch(signOut()); return; }
    const timer = setTimeout(() => dispatch(signOut()), Math.min(duration, 2147483647));
    return () => clearTimeout(timer);
  }, [state.session, dispatch]);
  if ((!fonts && !fontError) || !state.ready) return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: c.background }}><Loading label="" /></View>;
  return <><StatusBar style={state.dark ? 'light' : 'dark'} /><Stack screenOptions={screenOptions} /><LaunchOverlay /></>;
}
// Covers the app on launch until the first catalog request settles, then fades away.
function LaunchOverlay() {
  const c = useColors(); const settled = useShop(s => s.loadedAt > 0 || !!s.error);
  const [opacity] = useState(() => new Animated.Value(1)); const [minimumShown, setMinimumShown] = useState(false); const [gone, setGone] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setMinimumShown(true), 700); return () => clearTimeout(timer); }, []);
  const leaving = settled && minimumShown;
  useEffect(() => { if (leaving) Animated.timing(opacity, { toValue: 0, duration: 260, useNativeDriver: true }).start(() => setGone(true)); }, [leaving, opacity]);
  if (gone) return null;
  return <Animated.View pointerEvents={leaving ? 'none' : 'auto'} style={[StyleSheet.absoluteFill, { opacity, backgroundColor: c.background, justifyContent: 'center' }]}><Loading label="" /></Animated.View>;
}
export default function Layout() { return <Provider store={store}><Root /></Provider>; }
