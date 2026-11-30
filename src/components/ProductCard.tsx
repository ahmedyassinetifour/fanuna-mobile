import { memo } from 'react';
import { Image, Pressable, View } from 'react-native';
import { Heart, Package, ShoppingCartPlus } from 'lucide-react-native';
import { router } from 'expo-router';
import type { Product } from '../types';
import { add, favorite, useAppDispatch, useShop } from '../store';
import { useColors } from '../theme';
import { money } from '../lib/api';
import { goToTab } from '../lib/nav';
import { IconButton, styles, Txt } from './ui';

export const ProductCard = memo(function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const c = useColors(); const dispatch = useAppDispatch(); const liked = useShop(s => s.favorites.includes(product.id));
  const sale = !!product.previous_price && product.previous_price > product.price;
  return <View style={[{ overflow: 'hidden', borderRadius: 17, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, flex: 1 }, styles.shadow]}>
    <Pressable accessibilityRole="button" accessibilityLabel={`View ${product.name}`} onPress={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })}>
      <Image source={{ uri: product.images[0] }} style={{ width: '100%', aspectRatio: 1 }} resizeMode="cover" />
      {sale && <View style={{ position: 'absolute', top: 10, right: 10, borderRadius: 20, backgroundColor: '#be123c', paddingHorizontal: 10, paddingVertical: 3 }}><Txt bold style={{ color: '#fff', fontSize: 11 }}>Sale</Txt></View>}
      {product.stock === 0 && <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#111827dd', padding: 5 }}><Txt style={{ color: '#fff', textAlign: 'center', fontSize: 12 }}>Out of stock</Txt></View>}
      <View style={{ padding: compact ? 12 : 20, paddingBottom: 4, gap: 5 }}><Txt bold tone="primary" numberOfLines={2} style={{ fontSize: compact ? 14 : 18, lineHeight: compact ? 21 : 27, minHeight: compact ? 42 : 0 }}>{product.name}</Txt>{!compact && <Txt tone="muted" numberOfLines={2}>{product.description}</Txt>}</View>
    </Pressable>
    <View style={{ paddingHorizontal: compact ? 12 : 20, paddingBottom: 8, marginTop: 'auto' }}><Txt bold tone="accent" style={{ fontSize: compact ? 16 : 20, marginTop: 6 }}>{money(product.price)}</Txt>{/* Grid cards keep the old-price line even without a sale, so prices line up across a row. */}{sale ? <Txt tone="muted" style={{ textDecorationLine: 'line-through', fontSize: 11 }}>{money(product.previous_price!)}</Txt> : compact && <Txt style={{ fontSize: 11, opacity: 0 }}> </Txt>}
      <View style={[styles.row, { justifyContent: compact ? 'space-between' : 'flex-end', gap: 0 }]}>
        {!compact && <IconButton label="View product" onPress={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })}><Package color={c.primary} size={21} /></IconButton>}
        <IconButton label={`Add ${product.name} to cart`} disabled={!product.stock} onPress={() => { dispatch(add({ product })); goToTab('/cart'); }}><ShoppingCartPlus color={c.accent} size={21} /></IconButton>
        <IconButton label={liked ? 'Remove from wishlist' : 'Add to wishlist'} onPress={() => dispatch(favorite(product.id))}><Heart color={liked ? '#e45c7e' : c.muted} fill={liked ? '#e45c7e' : 'transparent'} size={21} /></IconButton>
      </View>
    </View>
  </View>;
});
