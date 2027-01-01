import { createContext, useContext } from 'react';

import { setInventory } from '../../../redux/inventorySlice';
import type { AppDispatch, RootState } from '../../../redux/store';

export const coveragePrototypeEnabled = process.env.EXPO_PUBLIC_COVERAGE_PROTOTYPE === '1';

export type Variant = 'A' | 'B';
export type Requirement = { tag: string; minimum: number };
export type Configuration = { name: string; requirements: Requirement[] };

export const CoveragePrototypeContext = createContext<{
  variant: Variant;
  configurations: Configuration[];
  active: Configuration | undefined;
  activate: (configuration: Configuration) => void;
  save: (configuration: Configuration) => void;
}>({
  variant: 'A',
  configurations: [],
  active: undefined,
  activate: () => {},
  save: () => {},
});

export function useCoveragePrototype() {
  return useContext(CoveragePrototypeContext);
}

export function normalizeTag(tag: string) {
  return tag.trim().toLowerCase().replace(/\s+/g, '-');
}

export function saveSampleItem(values: ItemFormData, id = `sample-${Date.now()}`) {
  return (dispatch: AppDispatch, getState: () => RootState) => {
    const { inventory } = getState().inventory;
    const item: ItemData = { ...values, id };
    const updated = inventory.some((entry) => entry.id === id)
      ? inventory.map((entry) => (entry.id === id ? item : entry))
      : [...inventory, item];

    dispatch(setInventory({ inventory: updated }));
  };
}

export function removeSampleItem(id: string) {
  return (dispatch: AppDispatch, getState: () => RootState) => {
    const inventory = getState().inventory.inventory.filter((item) => item.id !== id);
    dispatch(setInventory({ inventory }));
  };
}
