import { Alert, Image, View } from 'react-native';
import { LogOut, Settings, UserRound } from 'lucide-react-native';
import { router } from 'expo-router';
import { Button, Card, Page, styles, Txt } from '../../components/ui';
import { signOut, useAppDispatch, useShop } from '../../store';
import { useColors } from '../../theme';

export default function Account() {
  const { session } = useShop(s => ({ session: s.session })); const c = useColors(); const dispatch = useAppDispatch();
  return <Page><Txt bold tone="primary" style={[styles.title, { textAlign: 'center' }]}>Your account</Txt><View style={[styles.line, { alignSelf: 'center' }]} /><Card style={{ alignItems: 'center', paddingVertical: 28 }}><View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: c.inset, alignItems: 'center', justifyContent: 'center' }}><UserRound color={c.primary} size={30} /></View><Txt bold tone="primary" style={styles.sectionTitle}>{session ? session.user.name : 'Welcome to Fanuna'}</Txt><Txt tone="muted" style={{ textAlign: 'center' }}>{session ? session.user.email : 'Sign in to manage the collection, or create your account.'}</Txt>{!session && <View style={{ alignSelf: 'stretch', gap: 12 }}><Button title="Sign in" onPress={() => router.push('/login')} /><Button title="Create account" variant="outline" onPress={() => router.push('/signup')} /></View>}</Card>
    {session && <Card><View style={styles.row}><Settings color={c.primary} size={22} /><Txt bold tone="primary">Control panel</Txt></View><Txt tone="muted">Manage products, images, prices, stock, and categories.</Txt><Button title="Open control panel" onPress={() => router.push('/admin')} /><Button title="Log out" icon={<LogOut color={c.primary} size={18} />} variant="outline" onPress={() => Alert.alert('Log out?', 'Your cart and wishlist will stay on this device.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Log out', onPress: () => dispatch(signOut()) }])} /></Card>}
    <Card><Image source={require('../../../assets/logo2.png')} style={{ width: 40, height: 40, resizeMode: 'contain' }} /><Txt bold tone="primary">Made for a life well lived.</Txt><Txt tone="muted">Discover the story behind our collection.</Txt><Button title="About Fanuna" variant="outline" onPress={() => router.push('/about')} /></Card>
  </Page>;
}
