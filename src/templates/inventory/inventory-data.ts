import { backendJson } from '../../services/backend';

export interface Product { id: string; name: string; category: string; price: number; stock: number; icon: string; }

export const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const currency = (value: number): string =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

/** A quantity is valid when empty or a whole number of 0 or more. */
export const validQuantity = (q: number | null | undefined): boolean => q === null || q === undefined || (Number.isInteger(q) && q >= 0);

/** Stock level label and chip class for the inventory table. */
export const stockLevel = (stock: number): [string, string] => (stock <= 0 ? ['Out of stock', 'chip-err'] : stock < 4 ? ['Low', 'chip-warn'] : ['In stock', 'chip-ok']);

export const loadInventory = (): Promise<Product[]> => backendJson<Product[]>('/api/inventory').then((list: Product[]) => (Array.isArray(list) ? list : []));
