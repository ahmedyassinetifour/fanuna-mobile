import { configureStore, createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { fetchCatalog, setUnauthorizedHandler } from '../lib/api';
import type { CartLine, Category, Product, Session } from '../types';

type State = { ready: boolean; dark: boolean; session: Session | null; items: CartLine[]; favorites: string[]; coupon: string; products: Product[]; categories: Category[]; loading: boolean; error: string; loadedAt: number };
const initialState: State = { ready: false, dark: false, session: null, items: [], favorites: [], coupon: '', products: [], categories: [], loading: false, error: '', loadedAt: 0 };
export const refreshCatalog = createAsyncThunk('shop/catalog', fetchCatalog, { condition: (_, api) => !(api.getState() as { shop: State }).shop.loading });
const shop = createSlice({ name: 'shop', initialState, reducers: {
  hydrate(state, action: PayloadAction<Partial<State>>) { Object.assign(state, action.payload, { ready: true }); },
  toggleTheme(state) { state.dark = !state.dark; },
  signIn(state, action: PayloadAction<Session>) { state.session = action.payload; },
  signOut(state) { state.session = null; },
  favorite(state, action: PayloadAction<string>) { state.favorites = state.favorites.includes(action.payload) ? state.favorites.filter(id => id !== action.payload) : [...state.favorites, action.payload]; },
  add(state, action: PayloadAction<{ product: Product; quantity?: number }>) {
    const product = state.products.find(p => p.id === action.payload.product.id) || action.payload.product;
    const amount = Math.max(1, Math.floor(action.payload.quantity || 1));
    const line = state.items.find(l => l.product.id === product.id);
    if (line) { line.product = product; line.quantity = Math.min(product.stock, line.quantity + amount); }
    else if (product.stock > 0) state.items.push({ product, quantity: Math.min(product.stock, amount) });
  },
  quantity(state, action: PayloadAction<{ id: string; amount: number }>) { const line = state.items.find(l => l.product.id === action.payload.id); if (line) line.quantity = Math.max(0, Math.min(line.product.stock, line.quantity + action.payload.amount)); state.items = state.items.filter(l => l.quantity > 0); },
  remove(state, action: PayloadAction<string>) { state.items = state.items.filter(l => l.product.id !== action.payload); },
  setCoupon(state, action: PayloadAction<string>) { state.coupon = action.payload; },
}, extraReducers: builder => builder
  .addCase(refreshCatalog.pending, state => { state.loading = true; state.error = ''; })
  .addCase(refreshCatalog.rejected, (state, action) => { state.loading = false; state.error = action.error.message || 'Could not load the collection.'; })
  .addCase(refreshCatalog.fulfilled, (state, action) => {
    Object.assign(state, action.payload, { loading: false, error: '', loadedAt: Date.now() });
    state.items = state.items.flatMap(line => { const product = state.products.find(p => p.id === line.product.id); return product && product.stock > 0 ? [{ product, quantity: Math.min(product.stock, line.quantity) }] : []; });
    state.favorites = state.favorites.filter(id => state.products.some(p => p.id === id));
  }) });
export const { hydrate, toggleTheme, signIn, signOut, favorite, add, quantity, remove, setCoupon } = shop.actions;
export const store = configureStore({ reducer: { shop: shop.reducer } });
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
// Subscribe to only the fields a component reads, so unrelated updates don't re-render it.
export const useShop = <T,>(pick: (shop: State) => T) => useSelector((state: RootState) => pick(state.shop), shallowEqual);
setUnauthorizedHandler(() => store.dispatch(signOut()));

export async function bootstrap() {
  let session: Session | null = null;
  let local: Partial<State> = {};
  try { const saved = await AsyncStorage.getItem('fanuna.mobile'); if (saved) local = JSON.parse(saved); } catch { /* Start with clean local preferences. */ }
  try { const value = await SecureStore.getItemAsync('fanuna.session'); if (value) session = JSON.parse(value); } catch { /* Secure storage can be unavailable until the device is unlocked. */ }
  store.dispatch(hydrate({ dark: !!local.dark, items: Array.isArray(local.items) ? local.items : [], favorites: Array.isArray(local.favorites) ? local.favorites : [], coupon: ['WELCOME10', 'FANUNA15'].includes(local.coupon || '') ? local.coupon : '', session }));
  void store.dispatch(refreshCatalog());
}
let previousSession: Session | null | undefined;
let previousLocal = '';
let saving = Promise.resolve();
store.subscribe(() => {
  const s = store.getState().shop;
  if (!s.ready) return;
  const local = JSON.stringify({ dark: s.dark, items: s.items, favorites: s.favorites, coupon: s.coupon });
  if (local !== previousLocal) { previousLocal = local; saving = saving.then(() => AsyncStorage.setItem('fanuna.mobile', local)).catch(() => {}); }
  if (previousSession !== s.session) { previousSession = s.session; const session = s.session; saving = saving.then(async () => { if (session) await SecureStore.setItemAsync('fanuna.session', JSON.stringify(session)); else await SecureStore.deleteItemAsync('fanuna.session'); }).catch(() => {}); }
});
