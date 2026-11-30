import { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { Check, Folder, Package, Pencil, Plus, Trash2, X } from 'lucide-react-native';
import { Redirect } from 'expo-router';
import { Button, Card, ErrorState, Field, IconButton, Loading, styles, TopBar, Txt } from '../components/ui';
import { RecordEditor } from '../components/RecordEditor';
import { money, normalizeProduct, request } from '../lib/api';
import { refreshCatalog, useAppDispatch, useShop } from '../store';
import { useColors } from '../theme';
import type { Category, Product } from '../types';

export default function Admin() {
  const c = useColors(); const { session } = useShop(s => ({ session: s.session })); const dispatch = useAppDispatch();
  const [tab, setTab] = useState<'product' | 'category'>('product'); const [products, setProducts] = useState<Product[]>([]); const [categories, setCategories] = useState<Category[]>([]); const [query, setQuery] = useState(''); const [loading, setLoading] = useState(true); const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [notice, setNotice] = useState(''); const [editor, setEditor] = useState<{ kind: 'product' | 'category'; record?: Product | Category } | null>(null);
  const load = useCallback(async () => {
    if (!session) return;
    setLoading(true); setError('');
    try { const [p, cat] = await Promise.all([request<Product[]>('/products', {}, session.token), request<Category[]>('/admin/categories', {}, session.token)]); setProducts(p.map(normalizeProduct)); setCategories(cat); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not load the control panel.'); } finally { setLoading(false); }
  }, [session]);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  if (!session) return <Redirect href="/login" />;
  const route = (kind: 'product' | 'category') => kind === 'product' ? '/products' : '/admin/categories';
  async function save(body: Record<string, unknown>) {
    if (!editor || !session) return;
    await request(`${route(editor.kind)}${editor.record ? `/${editor.record.id}` : ''}`, { method: editor.record ? 'PUT' : 'POST', body: JSON.stringify(body) }, session.token);
    setEditor(null); setNotice('Changes saved.'); await load(); void dispatch(refreshCatalog());
  }
  function remove(kind: 'product' | 'category', item: Product | Category) {
    Alert.alert(`Delete ${kind}?`, `Delete “${item.name}”? ${kind === 'category' ? 'Linked products will remain without this category.' : 'This cannot be undone.'}`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => { void mutate(`${route(kind)}/${item.id}`, 'DELETE'); } }]);
  }
  async function mutate(path: string, method: string, body?: unknown) {
    if (!session || busy) return;
    setBusy(true); setError('');
    try { await request(path, { method, ...(body ? { body: JSON.stringify(body) } : {}) }, session.token); setNotice('Changes saved.'); await load(); void dispatch(refreshCatalog()); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not update.'); } finally { setBusy(false); }
  }
  const matchingProducts = products.filter(p => `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase()));
  const matchingCategories = categories.filter(cat => cat.name.toLowerCase().includes(query.toLowerCase()));
  return <><TopBar title="Control panel" back /><ScrollView style={{ flex: 1, backgroundColor: c.panel }} contentContainerStyle={{ padding: 18, gap: 18, paddingBottom: 36 }} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={loading && !!products.length} onRefresh={() => void load()} tintColor={c.primary} />}>
    <View><Txt bold style={styles.sectionTitle}>Welcome, {session.user.name}</Txt><Txt tone="muted" style={{ fontSize: 12 }}>Manage your store</Txt></View>
    <View style={{ flexDirection: 'row', backgroundColor: c.panelSurface, borderRadius: 14, borderWidth: 1, borderColor: c.border, padding: 5 }}>{(['product', 'category'] as const).map(t => <Pressable key={t} onPress={() => { setTab(t); setQuery(''); setNotice(''); }} style={{ flex: 1, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: tab === t ? c.primary : 'transparent', flexDirection: 'row', gap: 8 }}>{t === 'product' ? <Package color={tab === t ? c.panelSurface : c.muted} size={18} /> : <Folder color={tab === t ? c.panelSurface : c.muted} size={18} />}<Txt bold style={{ color: tab === t ? c.panelSurface : c.muted }}>{t === 'product' ? 'Products' : 'Categories'}</Txt></Pressable>)}</View>
    {!!notice && <Txt tone="primary" accessibilityLiveRegion="polite">{notice}</Txt>}
    <Card style={{ backgroundColor: c.panelSurface }}><View style={styles.between}><Txt bold style={{ fontSize: 20 }}>{tab === 'product' ? 'Products' : 'Categories'}</Txt><Button title="Add new" icon={<Plus color="#fff" size={17} />} disabled={loading || busy} onPress={() => setEditor({ kind: tab })} /></View><Field label="Search by name" value={query} onChangeText={setQuery} placeholder="Search…" />
      {loading ? <Loading label="Loading control panel" /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : tab === 'product' ? matchingProducts.map(p => <View key={p.id} style={{ paddingVertical: 14, borderTopWidth: 1, borderColor: c.border, gap: 10 }}><View style={[styles.row, { alignItems: 'flex-start' }]}><Image source={{ uri: p.images[0] }} style={{ width: 58, height: 68, borderRadius: 9 }} /><View style={{ flex: 1 }}><Txt bold>{p.name}</Txt><Txt tone="accent">{money(p.price)}</Txt><Txt tone="muted" style={{ fontSize: 11 }}>{p.category || 'No category'} · Stock {p.stock}{p.featured ? ' · Featured' : ''}</Txt></View></View><View style={[styles.row, { justifyContent: 'flex-end' }]}><Button title="Edit" variant="outline" disabled={busy} onPress={() => setEditor({ kind: 'product', record: p })} /><Button title="Delete" variant="danger" disabled={busy} onPress={() => remove('product', p)} /></View></View>) : matchingCategories.map(cat => <View key={cat.id} style={{ paddingVertical: 14, borderTopWidth: 1, borderColor: c.border, gap: 10 }}><View style={styles.between}><Txt bold style={{ flex: 1 }}>{cat.name}</Txt><View style={[styles.row, { gap: 0 }]}><IconButton disabled={busy} label={cat.is_active ? 'Deactivate category' : 'Activate category'} onPress={() => void mutate(`/admin/categories/${cat.id}`, 'PUT', { is_active: !cat.is_active })}>{cat.is_active ? <Check color={c.success} size={20} /> : <X color={c.danger} size={20} />}</IconButton><IconButton label="Edit category" disabled={busy} onPress={() => setEditor({ kind: 'category', record: cat })}><Pencil color={c.primary} size={20} /></IconButton><IconButton label="Delete category" disabled={busy} onPress={() => remove('category', cat)}><Trash2 color={c.danger} size={20} /></IconButton></View></View>{!!cat.description && <Txt tone="muted">{cat.description}</Txt>}<Txt tone="muted" style={{ fontSize: 12 }}>{cat.products_count || 0} products · Order {cat.sort_order} · {cat.is_active ? 'Active' : 'Inactive'}</Txt></View>)}
      {!loading && !error && !(tab === 'product' ? matchingProducts.length : matchingCategories.length) && <Txt tone="muted" style={{ textAlign: 'center', padding: 24 }}>No matching {tab === 'product' ? 'products' : 'categories'}.</Txt>}
    </Card>
  </ScrollView>{editor && <RecordEditor {...editor} categories={categories} onSave={save} onClose={() => setEditor(null)} />}</>;
}
