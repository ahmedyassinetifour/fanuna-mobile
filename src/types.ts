export type Product = { id: string; name: string; description: string; price: number; previous_price?: number; stock: number; featured: boolean; category: string; category_id: string | null; imageUrl: string; images: string[] };
export type Category = { id: string; name: string; description: string; is_active: boolean; sort_order: number; products_count?: number };
export type Session = { token: string; user: { id: string; name: string; email: string } };
export type CartLine = { product: Product; quantity: number };
