/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Product } from '../types';
import { fetchProducts } from '../services/api';

type Catalog = { products: Product[]; productsLoading: boolean; productsError: string | null };
const DataContext = createContext<Catalog | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog>({ products: [], productsLoading: true, productsError: null });
  useEffect(() => {
    let active = true;
    fetchProducts().then(products => {
      if (active) setCatalog({ products, productsLoading: false, productsError: null });
    }).catch(() => {
      if (active) setCatalog({ products: [], productsLoading: false, productsError: 'Impossible de charger les produits.' });
    });
    return () => { active = false; };
  }, []);
  return <DataContext.Provider value={catalog}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
}
