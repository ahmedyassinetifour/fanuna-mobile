import { Image, View } from 'react-native';
import { ArrowDown, Leaf, PackageCheck } from 'lucide-react-native';
import { router } from 'expo-router';
import { Button, Card, ErrorState, Loading, Page, styles, Txt } from '../../components/ui';
import { ProductCard } from '../../components/ProductCard';
import { refreshCatalog, useAppDispatch, useShop } from '../../store';
import { useColors } from '../../theme';

export default function Home() {
  const state = useShop(s => ({ products: s.products, loading: s.loading, error: s.error })); const c = useColors(); const dispatch = useAppDispatch();
  return <Page>
    <Card style={[styles.shadow, { padding: 26, paddingVertical: 32, alignItems: 'center', gap: 20 }]}>
      <Image source={require('../../../assets/logo2.png')} style={{ width: 60, height: 60, resizeMode: 'contain' }} />
      <Txt bold tone="primary" style={[styles.title, { textAlign: 'center', fontSize: 34, lineHeight: 45 }]}>Blooming{ '\n' }Details</Txt>
      <View style={styles.line} />
      <Txt tone="accent" style={{ textAlign: 'center', lineHeight: 26 }}>With every piece we add a touch of love that blooms in your details and tells your story in its own way.</Txt>
      <Button title="Explore collection" icon={<ArrowDown color="#fff" size={18} />} onPress={() => router.push('/products')} style={{ alignSelf: 'stretch' }} />
      <Button title="About Fanuna" variant="outline" onPress={() => router.push('/about')} style={{ alignSelf: 'stretch' }} />
    </Card>
    <Txt bold tone="primary" style={[styles.sectionTitle, { textAlign: 'center', marginTop: 10 }]}>Our products</Txt>
    <View style={[styles.line, { alignSelf: 'center' }]} />
    {state.loading && !state.products.length ? <Loading /> : state.error ? <ErrorState message={state.error} onRetry={() => dispatch(refreshCatalog())} /> : state.products.some(p => p.featured) ? state.products.filter(p => p.featured).slice(0, 3).map(p => <ProductCard key={p.id} product={p} />) : <Txt tone="muted">Our next collection is on its way.</Txt>}
    <Button title="View all products" onPress={() => router.push('/products')} />
    <Card><View style={styles.row}><Leaf color={c.primary} size={24} /><Txt bold tone="primary">Thoughtfully made</Txt></View><Txt tone="muted">Handcrafted and personalized pieces, made with love and attention to detail.</Txt><View style={styles.row}><PackageCheck color={c.accent} size={24} /><Txt bold tone="primary">Everyday little joys</Txt></View><Txt tone="muted">Useful, beautiful things for a life well lived.</Txt></Card>
  </Page>;
}
