import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Animated, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native';
import { ArrowLeft, Check, ChevronDown, CircleAlert, Moon, Sun, X } from 'lucide-react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, useColors } from '../theme';
import { toggleTheme, useAppDispatch, useShop } from '../store';

export function Txt({ children, style, tone = 'text', bold = false, ...rest }: { children?: ReactNode; style?: StyleProp<TextStyle>; tone?: 'text' | 'muted' | 'primary' | 'accent' | 'danger'; bold?: boolean } & Omit<React.ComponentProps<typeof Text>, 'style'>) {
  const c = useColors(); return <Text {...rest} style={[{ color: c[tone], fontFamily: bold ? fonts.bold : fonts.regular, fontSize: 14, lineHeight: 22 }, style]}>{children}</Text>;
}
export function Button({ title, onPress, variant = 'primary', disabled, busy, icon, style }: { title: string; onPress: () => void; variant?: 'primary' | 'outline' | 'danger'; disabled?: boolean; busy?: boolean; icon?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors(); const filled = variant !== 'outline';
  return <Pressable accessibilityRole="button" accessibilityLabel={title} disabled={disabled || busy} onPress={onPress} style={({ pressed }) => [{ minHeight: 48, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 13, backgroundColor: filled ? variant === 'danger' ? '#be123c' : '#2f6e6a' : 'transparent', borderWidth: 1, borderColor: filled ? 'transparent' : c.border, flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center', opacity: disabled || busy ? .5 : pressed ? .78 : 1 }, style]}>{busy ? <ActivityIndicator color={filled ? '#fff' : c.primary} /> : icon}<Txt bold style={{ color: filled ? '#fff' : c.primary }}>{title}</Txt></Pressable>;
}
export function IconButton({ label, children, onPress, disabled, style }: { label: string; children: ReactNode; onPress: () => void; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={({ pressed }) => [{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, opacity: disabled ? .3 : pressed ? .5 : 1 }, style]}>{children}</Pressable>;
}
export function TopBar({ title, back = false, actions }: { title?: string; back?: boolean; actions?: ReactNode }) {
  const c = useColors(); const dispatch = useAppDispatch(); const dark = useShop(s => s.dark);
  // Insets come from the root provider's initial metrics, so the bar sits below the status bar from the first frame
  // (SafeAreaView measures natively after mounting, which made new screens jump down).
  const { top } = useSafeAreaInsets();
  return <View style={{ backgroundColor: c.background, paddingTop: top }}><View style={{ height: 64, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 1, borderColor: c.border }}>
    {back && <IconButton label="Go back" onPress={() => router.canGoBack() ? router.back() : router.replace('/')}><ArrowLeft color={c.primary} size={22} /></IconButton>}
    {title ? <Txt bold style={{ flex: 1, fontSize: 18 }}>{title}</Txt> : <Image source={require('../../assets/logo1.png')} style={{ width: 116, height: 48, resizeMode: 'contain', marginRight: 'auto' }} />}
    {actions}<IconButton label={dark ? 'Light mode' : 'Dark mode'} onPress={() => dispatch(toggleTheme())}>{dark ? <Sun color={c.accent} size={22} /> : <Moon color={c.primary} size={22} />}</IconButton>
  </View></View>;
}
export function Page({ children, style, scroll = true }: { children: ReactNode; style?: StyleProp<ViewStyle>; scroll?: boolean }) {
  const c = useColors(); return <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>{scroll ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[{ padding: 20, gap: 20, paddingBottom: 36 }, style]}>{children}</ScrollView> : <View style={[{ flex: 1 }, style]}>{children}</View>}</KeyboardAvoidingView>;
}
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors(); return <View style={[{ backgroundColor: c.surface, borderRadius: 18, borderWidth: 1, borderColor: c.border, padding: 20, gap: 14 }, style]}>{children}</View>;
}
export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  const c = useColors(); return <View style={{ gap: 7 }}><Txt tone="muted" style={{ fontSize: 12 }}>{label}</Txt><TextInput {...props} placeholderTextColor={c.muted} style={[{ borderWidth: 1, borderColor: error ? c.danger : c.border, borderRadius: 11, paddingHorizontal: 13, paddingVertical: 12, minHeight: 48, color: c.text, backgroundColor: c.inset, fontFamily: fonts.regular, fontSize: 14, textAlignVertical: props.multiline ? 'top' : 'center' }, props.style]} />{error && <Txt tone="danger" style={{ fontSize: 12 }}>{error}</Txt>}</View>;
}
export function Select({ label, value, options, onChange }: { label: string; value: string; options: { label: string; value: string }[]; onChange: (value: string) => void }) {
  const c = useColors(); const [open, setOpen] = useState(false);
  return <View style={{ gap: 7 }}><Txt tone="muted" style={{ fontSize: 12 }}>{label}</Txt><Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => setOpen(true)} style={{ minHeight: 48, borderWidth: 1, borderColor: c.border, borderRadius: 11, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: c.inset }}><Txt style={{ flex: 1 }} numberOfLines={1}>{options.find(o => o.value === value)?.label || 'Select'}</Txt><ChevronDown color={c.muted} size={18} /></Pressable><Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}><Pressable style={styles.backdrop} onPress={() => setOpen(false)}><Pressable onPress={e => e.stopPropagation()} style={{ backgroundColor: c.surface, padding: 20, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '75%', paddingBottom: 36 }}><View style={styles.between}><Txt bold style={{ fontSize: 18 }}>{label}</Txt><IconButton label="Close selection" onPress={() => setOpen(false)}><X color={c.text} /></IconButton></View><ScrollView>{options.map(option => <Pressable key={option.value} accessibilityRole="button" onPress={() => { onChange(option.value); setOpen(false); }} style={{ paddingVertical: 14, borderBottomWidth: 1, borderColor: c.border, flexDirection: 'row', justifyContent: 'space-between' }}><Txt tone={value === option.value ? 'primary' : 'text'}>{option.label}</Txt>{value === option.value && <Check color={c.primary} size={20} />}</Pressable>)}</ScrollView></Pressable></Pressable></Modal></View>;
}
export function Loading({ label = 'Loading products' }: { label?: string }) {
  const c = useColors(); const [turn] = useState(() => new Animated.Value(0));
  useEffect(() => { const animation = Animated.loop(Animated.timing(turn, { toValue: 1, duration: 1400, useNativeDriver: true })); animation.start(); return () => animation.stop(); }, [turn]);
  return <View accessibilityRole="progressbar" accessibilityLabel={label || 'Loading'} style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 56, gap: 22 }}><View style={{ width: 108, height: 108, alignItems: 'center', justifyContent: 'center' }}><Image source={require('../../assets/logo2.png')} style={{ width: 68, height: 68, resizeMode: 'contain' }} /><Animated.View style={{ position: 'absolute', width: 108, height: 108, borderRadius: 54, borderWidth: 3, borderColor: c.border, borderTopColor: c.primary, transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }} /></View>{!!label && <LoadingLabel text={label} />}</View>;
}
// Dots appear one after another beside the label, positioned outside it so the text itself stays centred.
function LoadingLabel({ text }: { text: string }) {
  const [dots, setDots] = useState(0);
  useEffect(() => { const timer = setInterval(() => setDots(count => (count + 1) % 4), 400); return () => clearInterval(timer); }, []);
  return <View accessible accessibilityLabel={text}><Txt tone="primary" style={{ textAlign: 'center' }}>{text}</Txt><Txt tone="primary" style={{ position: 'absolute', left: '100%', top: 0 }}>{'.'.repeat(dots)}</Txt></View>;
}
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const c = useColors(); return <View accessibilityLiveRegion="polite" style={{ alignItems: 'center', paddingVertical: 30, gap: 14, paddingHorizontal: 12 }}><CircleAlert color={c.accent} size={34} /><Txt bold tone="primary" style={{ fontSize: 18 }}>Something went wrong</Txt><Txt tone="muted" style={{ textAlign: 'center' }}>{message}</Txt>{onRetry && <Button title="Try again" onPress={onRetry} />}</View>;
}
export const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 10 }, between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }, backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,.58)', justifyContent: 'flex-end' }, title: { fontSize: 28, lineHeight: 38 }, sectionTitle: { fontSize: 22, lineHeight: 30 }, line: { height: 3, width: 60, backgroundColor: '#a35a15', borderRadius: 5 }, chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, borderWidth: 1 }, shadow: { shadowColor: '#183735', shadowOpacity: .07, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 2 } });
