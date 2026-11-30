import { useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { Heart, Minus, Plus, ShoppingCartPlus } from 'lucide-react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Card, ErrorState, IconButton, Loading, Page, styles, TopBar, Txt } from '../../components/ui';
import { ProductCard } from '../../components/ProductCard';
import { add, favorite, refreshCatalog, useAppDispatch, useShop } from '../../store';
import { money } from '../../lib/api';
import { goToTab } from '../../lib/nav';
import { useColors } from '../../theme';

export default function Details() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ProductDetails key={id} id={id} />;
}
function ProductDetails({ id }: { id: string }) {
  const state = useShop(s => ({ products: s.products, favorites: s.favorites, loading: s.loading, error: s.error })); const c = useColors(); const dispatch = useAppDispatch();
  const [image, setImage] = useState(0); const [quantity, setQuantity] = useState(1);
  const product = state.products.find(p => p.id === id);
  const count = Math.min(quantity, product?.stock || 1);
  const sale = product && !!product.previous_price && product.previous_price > product.price;
  return <><TopBar title="Product details" back /><Page>
    {state.error ? <ErrorState message={state.error} onRetry={() => dispatch(refreshCatalog())} /> : !product ? state.loading ? <Loading /> : <Card><Txt bold>Product not found</Txt><Button title="Back to products" onPress={() => goToTab('/products')} /></Card> : <>
      <View style={{ borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: c.border }}><Image source={{ uri: product.images[image] || product.images[0] }} style={{ width: '100%', aspectRatio: 1 }} />{sale && <View style={{ position: 'absolute', right: 14, top: 14, paddingVertical: 5, paddingHorizontal: 12, backgroundColor: '#be123c', borderRadius: 20 }}><Txt bold style={{ color: '#fff', fontSize: 12 }}>Sale</Txt></View>}</View>
      {product.images.length > 1 && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>{product.images.map((uri, i) => <Pressable accessibilityLabel={`Product image ${i + 1}`} key={uri} onPress={() => setImage(i)}><Image source={{ uri }} style={{ width: 64, height: 64, borderRadius: 10, borderWidth: 2, borderColor: image === i ? c.primary : c.border, opacity: image === i ? 1 : .65 }} /></Pressable>)}</ScrollView>}
      <Card><Txt tone="accent" style={{ fontSize: 12 }}>{product.category || 'Fanuna collection'}</Txt><View style={[styles.between, { alignItems: 'flex-start' }]}><Txt bold tone="primary" style={[styles.title, { flex: 1, fontSize: 25, lineHeight: 34 }]}>{product.name}</Txt><IconButton label="Toggle wishlist" onPress={() => dispatch(favorite(product.id))}><Heart color={state.favorites.includes(product.id) ? '#e45c7e' : c.muted} fill={state.favorites.includes(product.id) ? '#e45c7e' : 'transparent'} /></IconButton></View>
        <Txt bold tone="accent" style={{ fontSize: 25, lineHeight: 34 }}>{money(product.price)}</Txt>{sale && <View style={styles.row}><Txt tone="muted" style={{ textDecorationLine: 'line-through' }}>{money(product.previous_price!)}</Txt><Txt tone="danger">−{Math.round((1 - product.price / product.previous_price!) * 100)}%</Txt></View>}
        <Txt tone="muted" style={{ lineHeight: 25 }}>{product.description}</Txt><Txt tone="primary">{!product.stock ? 'Out of stock' : `${product.stock} available`}</Txt>
        {!!product.stock && <View style={styles.between}><Txt bold>Quantity</Txt><View style={[styles.row, { gap: 0, borderWidth: 1, borderColor: c.border, borderRadius: 12 }]}><IconButton label="Decrease quantity" disabled={count <= 1} onPress={() => setQuantity(Math.max(1, count - 1))}><Minus color={c.accent} size={18} /></IconButton><Txt bold style={{ width: 44, textAlign: 'center' }}>{count}</Txt><IconButton label="Increase quantity" disabled={count >= product.stock} onPress={() => setQuantity(Math.min(product.stock, count + 1))}><Plus color={c.accent} size={18} /></IconButton></View></View>}
        <Button title="Add to cart" disabled={!product.stock} icon={<ShoppingCartPlus color="#fff" size={20} />} onPress={() => { dispatch(add({ product, quantity: count })); goToTab('/cart'); }} />
      </Card>
      <Txt bold tone="primary" style={[styles.sectionTitle, { textAlign: 'center' }]}>You might also like</Txt><View style={[styles.line, { alignSelf: 'center' }]} />{state.products.filter(p => p.id !== product.id && p.category_id === product.category_id).slice(0, 2).map(p => <ProductCard key={p.id} product={p} />)}
    </>}
  </Page></>;
}
