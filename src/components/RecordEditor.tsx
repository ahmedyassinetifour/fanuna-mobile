import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, Switch, View } from 'react-native';
import { X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Category, Product } from '../types';
import { Button, Field, IconButton, Select, styles, Txt } from './ui';
import { useColors } from '../theme';

export function RecordEditor({ kind, record, categories, onClose, onSave }: { kind: 'product' | 'category'; record?: Product | Category; categories: Category[]; onClose: () => void; onSave: (body: Record<string, unknown>) => Promise<void> }) {
  const c = useColors(); const p = record as Product | undefined; const cat = record as Category | undefined;
  const [name, setName] = useState(record?.name || ''); const [description, setDescription] = useState(record?.description || ''); const [price, setPrice] = useState(String(p?.price ?? '')); const [previous, setPrevious] = useState(p?.previous_price && p.previous_price > p.price ? String(p.previous_price) : ''); const [stock, setStock] = useState(String(p?.stock ?? 0)); const [category, setCategory] = useState(p?.category_id || ''); const [images, setImages] = useState(p?.images?.join('\n') || ''); const [featured, setFeatured] = useState(p?.featured || false); const [active, setActive] = useState(cat?.is_active ?? true); const [order, setOrder] = useState(String(cat?.sort_order ?? 0));
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function save() {
    if (busy) return;
    if (!name.trim() || name.trim().length > (kind === 'product' ? 160 : 100)) { setError('Enter a valid name.'); return; }
    let body: Record<string, unknown>;
    if (kind === 'product') {
      const urls = images.split('\n').map(i => i.trim()).filter(Boolean);
      if (!description.trim() || !price.trim() || !stock.trim() || !Number.isFinite(Number(price)) || Number(price) < 0 || !Number.isInteger(Number(stock)) || Number(stock) < 0 || (previous && (!Number.isFinite(Number(previous)) || Number(previous) < 0))) { setError('Enter a description, non-negative price, and whole-number stock.'); return; }
      if (!urls.length || urls.some(url => { try { const u = new URL(url); return !['http:', 'https:'].includes(u.protocol) || !u.hostname; } catch { return true; } })) { setError('Enter at least one HTTP/HTTPS image URL, one per line.'); return; }
      body = { name: name.trim(), description: description.trim(), price: Number(price), previous_price: previous.trim() ? Number(previous) : Number(price), stock: Number(stock), category_id: category || null, images: urls, imageUrl: urls[0], featured };
    } else {
      if (!Number.isInteger(Number(order)) || Number(order) < 0) { setError('Sort order must be a non-negative whole number.'); return; }
      body = { name: name.trim(), description: description.trim(), is_active: active, sort_order: Number(order) };
    }
    setBusy(true); setError('');
    try { await onSave(body); } catch (err) { setError(err instanceof Error ? err.message : 'Could not save.'); } finally { setBusy(false); }
  }
  return <Modal animationType="slide" presentationStyle="pageSheet" onRequestClose={() => { if (!busy) onClose(); }}><SafeAreaView style={{ flex: 1, backgroundColor: c.panel }}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}><View style={[styles.between, { padding: 16, borderBottomWidth: 1, borderColor: c.border }]}><Txt bold style={{ fontSize: 20 }}>{record ? 'Edit' : 'Create'} {kind}</Txt><IconButton label="Close editor" disabled={busy} onPress={onClose}><X color={c.muted} /></IconButton></View><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, gap: 17, paddingBottom: 40 }}>
    <Field label={kind === 'product' ? 'Product name *' : 'Category name *'} value={name} onChangeText={setName} maxLength={kind === 'product' ? 160 : 100} editable={!busy} />
    {kind === 'product' ? <><View style={[styles.row, { alignItems: 'flex-start' }]}><View style={{ flex: 1 }}><Field label="Price (DA) *" value={price} onChangeText={setPrice} keyboardType="decimal-pad" editable={!busy} /></View><View style={{ flex: 1 }}><Field label="Previous price" value={previous} onChangeText={setPrevious} keyboardType="decimal-pad" editable={!busy} /></View></View><Field label="Stock *" value={stock} onChangeText={setStock} keyboardType="number-pad" editable={!busy} /><Select label="Category" value={category} onChange={setCategory} options={[{ label: 'No category', value: '' }, ...categories.map(cat => ({ value: cat.id, label: cat.name + (cat.is_active ? '' : ' (inactive)') }))]} /><View style={styles.between}><Txt>Featured product</Txt><Switch value={featured} onValueChange={setFeatured} disabled={busy} trackColor={{ true: '#2f6e6a' }} /></View></> : <><Field label="Sort order" value={order} onChangeText={setOrder} keyboardType="number-pad" editable={!busy} /><View style={styles.between}><Txt>Active category</Txt><Switch value={active} onValueChange={setActive} disabled={busy} trackColor={{ true: '#2f6e6a' }} /></View></>}
    <Field label={`Description${kind === 'product' ? ' *' : ''}`} value={description} onChangeText={setDescription} multiline numberOfLines={4} maxLength={kind === 'product' ? 4000 : 2000} style={{ minHeight: 110 }} editable={!busy} />
    {kind === 'product' && <><Field label="Product image URLs *" value={images} onChangeText={setImages} multiline autoCapitalize="none" autoCorrect={false} placeholder="https://example.com/product.jpg" style={{ minHeight: 100 }} editable={!busy} /><Txt tone="muted" style={{ fontSize: 12 }}>One URL per line. The first image is the main image.</Txt></>}
    {!!error && <Txt tone="danger" accessibilityLiveRegion="polite">{error}</Txt>}<Button title="Save changes" busy={busy} onPress={() => void save()} /><Button title="Cancel" variant="outline" disabled={busy} onPress={onClose} />
  </ScrollView></KeyboardAvoidingView></SafeAreaView></Modal>;
}
