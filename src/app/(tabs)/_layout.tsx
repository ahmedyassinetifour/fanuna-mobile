import { useMemo } from 'react';
import { Tabs } from 'expo-router';
import { Heart, Home, ShoppingBag, ShoppingCart, UserRound } from 'lucide-react-native';
import { TopBar } from '../../components/ui';
import { fonts, useColors } from '../../theme';
import { useShop } from '../../store';

const header = () => <TopBar />;

export default function TabLayout() {
  const c = useColors(); const count = useShop(s => s.items.reduce((sum, l) => sum + l.quantity, 0));
  // Stable options: a cart change only updates the badge instead of re-rendering every tab header.
  const screenOptions = useMemo(() => ({ header, tabBarActiveTintColor: c.primary, tabBarInactiveTintColor: c.muted, tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border }, tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 10 }, sceneStyle: { backgroundColor: c.background } }), [c]);
  return <Tabs screenOptions={screenOptions}>
    <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color }) => <Home color={color} size={22} /> }} />
    <Tabs.Screen name="products" options={{ title: 'Products', tabBarIcon: ({ color }) => <ShoppingBag color={color} size={22} /> }} />
    <Tabs.Screen name="wishlist" options={{ title: 'Wishlist', tabBarIcon: ({ color }) => <Heart color={color} size={22} /> }} />
    <Tabs.Screen name="cart" options={{ title: 'Cart', tabBarBadge: count || undefined, tabBarBadgeStyle: { backgroundColor: '#a35a15', color: '#fff', fontFamily: fonts.medium }, tabBarIcon: ({ color }) => <ShoppingCart color={color} size={22} /> }} />
    <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: ({ color }) => <UserRound color={color} size={22} /> }} />
  </Tabs>;
}
