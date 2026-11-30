import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { CircleCheck, Eye, EyeOff } from 'lucide-react-native';
import { Redirect, router } from 'expo-router';
import { Button, Card, Field, IconButton, Page, styles, TopBar, Txt } from '../components/ui';
import { request } from '../lib/api';
import { signIn, useAppDispatch, useShop } from '../store';
import { useColors } from '../theme';
import type { Session } from '../types';

export function Auth({ signup = false }: { signup?: boolean }) {
  const c = useColors(); const { session } = useShop(s => ({ session: s.session })); const dispatch = useAppDispatch();
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState(''); const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(''); const [errors, setErrors] = useState<Record<string, string>>({}); const [createdEmail, setCreatedEmail] = useState('');
  if (session) return <Redirect href="/admin" />;
  async function submit() {
    if (busy) return;
    const e = email.trim().toLowerCase(); const next: Record<string, string> = {};
    if (signup && name.trim().length < 2) next.name = 'Enter at least two characters.';
    if (!/^\S+@\S+\.\S+$/.test(e)) next.email = 'Enter a valid email address.';
    if (!password || (signup && password.length < 8)) next.password = signup ? 'Use at least eight characters.' : 'Enter your password.';
    if (signup && confirm !== password) next.confirm = 'The passwords do not match.';
    setErrors(next); if (Object.keys(next).length) return;
    setBusy(true); setMessage(''); let created = createdEmail === e;
    try {
      await request('/health');
      if (signup && !created) { await request('/auth/register', { method: 'POST', body: JSON.stringify({ name: name.trim(), email: e, password }) }); created = true; setCreatedEmail(e); }
      const auth = await request<Session>('/auth/login', { method: 'POST', body: JSON.stringify({ email: e, password }) });
      dispatch(signIn(auth)); router.replace('/admin');
    } catch (err) {
      const text = err instanceof Error ? err.message : 'Could not sign in.';
      setMessage(created ? `Account created. Sign-in failed: ${text} Try signing in again.` : text);
    } finally { setBusy(false); }
  }
  return <><TopBar title={signup ? 'Create account' : 'Sign in'} back /><Page style={{ flexGrow: 1, justifyContent: 'center' }}><Card style={[styles.shadow, { padding: 26, gap: 20 }]}><View style={{ width: 64, height: 64, borderRadius: 18, backgroundColor: '#2f6e6a', alignItems: 'center', justifyContent: 'center', alignSelf: 'center' }}><CircleCheck color="#fff" size={32} /></View><View style={{ alignItems: 'center', gap: 8 }}><Txt bold style={{ fontSize: 25, lineHeight: 34 }}>{signup ? 'Create your account' : 'Welcome back'}</Txt><Txt tone="muted" style={{ textAlign: 'center' }}>{signup ? 'Get started with the control panel' : 'Sign in to your admin account'}</Txt></View>
    {signup && <Field label="Full name" value={name} onChangeText={setName} autoComplete="name" maxLength={120} error={errors.name} editable={!busy} />}
    <Field label="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="Enter your email" error={errors.email} editable={!busy} />
    <View><Field label="Password" value={password} onChangeText={setPassword} secureTextEntry={!visible} autoCapitalize="none" autoCorrect={false} autoComplete={signup ? 'new-password' : 'current-password'} placeholder="Enter your password" error={errors.password} editable={!busy} style={{ paddingRight: 48 }} /><View style={{ position: 'absolute', top: 26, right: 4 }}><IconButton label={visible ? 'Hide password' : 'Show password'} onPress={() => setVisible(!visible)}>{visible ? <Eye color={c.muted} size={20} /> : <EyeOff color={c.muted} size={20} />}</IconButton></View></View>
    {signup && <Field label="Confirm password" value={confirm} onChangeText={setConfirm} secureTextEntry={!visible} autoCapitalize="none" autoCorrect={false} autoComplete="new-password" error={errors.confirm} editable={!busy} />}
    {!!message && <Txt tone="danger" accessibilityLiveRegion="polite">{message}</Txt>}
    <Button title={busy ? 'Connecting…' : signup && !createdEmail ? 'Create account' : 'Sign in'} onPress={() => void submit()} busy={busy} />
    <Pressable disabled={busy} accessibilityRole="link" onPress={() => router.replace(signup ? '/login' : '/signup')}><Txt tone="primary" style={{ textAlign: 'center' }}>{signup ? 'Already have an account? Sign in' : 'New here? Create an account'}</Txt></Pressable>
  </Card><Image source={require('../../assets/logo1.png')} style={{ width: 110, height: 52, resizeMode: 'contain', alignSelf: 'center' }} /></Page></>;
}
