import { configureStore } from '@reduxjs/toolkit';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Alert } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import InventoryScreen from './InventoryScreen';
import alertReducer from '../../../redux/alertSlice';
import categoriesReducer from '../../../redux/categoriesSlice';
import inventoryReducer from '../../../redux/inventorySlice';
import listReducer from '../../../redux/listSlice';
import { setSelectedPack } from '../../../redux/myPackSlice';
import myPackReducer from '../../../redux/myPackSlice';
import packsReducer from '../../../redux/packsSlice';
import settingsReducer from '../../../redux/settingsSlice';
import userReducer from '../../../redux/userSlice';
import { theme } from '../../../theme';

jest.mock('firebase/firestore', () => ({
  addDoc: jest.fn(),
  collection: jest.fn(() => ({})),
  deleteDoc: jest.fn(),
  doc: jest.fn(() => ({})),
  getDoc: jest.fn(),
  getDocs: jest.fn(),
  onSnapshot: jest.fn(),
  setDoc: jest.fn(),
  updateDoc: jest.fn(),
}));
jest.mock('firebase/auth', () => ({
  createUserWithEmailAndPassword: jest.fn(),
  onAuthStateChanged: jest.fn(),
  signInAnonymously: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
}));
jest.mock('../../../config/firebase', () => ({ auth: {}, db: {} }));
jest.mock('camelize-ts', () => ({ __esModule: true, default: (value) => value }));
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const mockNavigate = jest.fn();
const mockNavigation = { navigate: mockNavigate, addListener: jest.fn(() => () => {}) };
jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    useNavigation: () => mockNavigation,
  };
});

const pack = {
  id: 'pack-1',
  brand: 'Hyperlite',
  model: 'Southwest',
  capacity: 55,
  weight: 1,
};

// Worked example, kilograms. Food is base-weight exempt; bottle liquid is 2 kg.
// base = pack 1 + shelter 2 + bottle 1 = 4
// total = base + food 3 = 7
// with liquid = total + 2 = 9
const shelter = { id: 'tent', name: 'Tent', weight: 2, category: '04' };
const food = { id: 'dinner', name: 'Dinner', weight: 3, category: '02' };
const bottle = {
  brand: 'Osprey',
  id: 'bottle',
  name: 'Bottle',
  weight: 1,
  category: '01',
  liquidCapacity: 2000,
};

function renderScreen({
  selectedPack = pack.id,
  items = [shelter, food, bottle],
  packedItems = items,
} = {}) {
  const store = configureStore({
    reducer: {
      alert: alertReducer,
      categories: categoriesReducer,
      inventory: inventoryReducer,
      lists: listReducer,
      myPack: myPackReducer,
      packs: packsReducer,
      settings: settingsReducer,
      user: userReducer,
    },
    preloadedState: {
      packs: { packs: [pack], isLoading: false },
      inventory: { inventory: items, isLoading: false },
      myPack: {
        selectedPack,
        itemsInPack: packedItems.map((item) => ({ id: item.id, qty: 1, isPacked: false })),
      },
      settings: { weightUnits: 'kg', liquidUnits: 'ml' },
    },
  });

  render(
    <Provider store={store}>
      <PaperProvider theme={theme}>
        <SafeAreaProvider>
          <InventoryScreen />
        </SafeAreaProvider>
      </PaperProvider>
    </Provider>
  );

  return store;
}

describe('<InventoryScreen />', () => {
  it.each(['bottle', 'osprey', '  OSPREY bottle  ', 'bottle osprey'])(
    'matches %s and retains only matching categories',
    (query) => {
      renderScreen();
      expect(screen.queryByLabelText('Search brand or item')).toBeNull();
      fireEvent.press(screen.getByLabelText('Search items'));
      fireEvent.changeText(screen.getByLabelText('Search brand or item'), query);
      expect(screen.getByText('Bottle')).toBeTruthy();
      expect(screen.queryByText('Tent')).toBeNull();
      expect(screen.queryByText('Dinner')).toBeNull();
      expect(screen.getAllByText('Water Containers')).toHaveLength(1);
      expect(screen.queryByText('Shelter')).toBeNull();
    }
  );

  it('handles missing brands and whitespace, Done, clearing, no matches, and Cancel', () => {
    renderScreen();
    fireEvent.press(screen.getByLabelText('Search items'));
    const field = () => screen.getByLabelText('Search brand or item');
    fireEvent.changeText(field(), 'tent');
    expect(screen.getByText('Tent')).toBeTruthy();
    fireEvent.press(screen.getByText('Done'));
    expect(field().props.value).toBe('tent');
    expect(screen.queryByText('Bottle')).toBeNull();
    fireEvent.press(screen.getByLabelText('Clear search text'));
    expect(field().props.value).toBe('');
    expect(screen.getByText('Bottle')).toBeTruthy();
    fireEvent.changeText(field(), '   ');
    expect(screen.getByText('Tent')).toBeTruthy();
    expect(screen.getByText('Dinner')).toBeTruthy();
    fireEvent.changeText(field(), 'nothing matches');
    expect(screen.getByText('No matching items')).toBeTruthy();
    fireEvent.press(screen.getByText('Clear search'));
    expect(screen.getByText('Bottle')).toBeTruthy();
    expect(field().props.value).toBe('');
    fireEvent.changeText(field(), 'bottle');
    fireEvent.press(screen.getByLabelText('Cancel search'));
    expect(screen.queryByLabelText('Search brand or item')).toBeNull();
    expect(screen.getByText('Tent')).toBeTruthy();
  });

  it('resets search on tab departure and pack selection', () => {
    const store = renderScreen();
    fireEvent.press(screen.getByLabelText('Search items'));
    fireEvent.changeText(screen.getByLabelText('Search brand or item'), 'bottle');
    const blur = mockNavigation.addListener.mock.calls
      .filter(([event]) => event === 'blur')
      .at(-1)[1];
    act(() => blur());
    expect(screen.queryByLabelText('Search brand or item')).toBeNull();
    expect(screen.getByText('Tent')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Search items'));
    fireEvent.changeText(screen.getByLabelText('Search brand or item'), 'tent');
    act(() => store.dispatch(setSelectedPack({ packId: 'pack-2' })));
    expect(screen.queryByLabelText('Search brand or item')).toBeNull();
    expect(screen.getByText('Bottle')).toBeTruthy();
  });

  it('searches all inventory and preserves Add item navigation', () => {
    renderScreen({ packedItems: [bottle] });
    fireEvent.press(screen.getByLabelText('Search items'));
    fireEvent.changeText(screen.getByLabelText('Search brand or item'), 'tent');
    expect(screen.getByText('Tent')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Add item'));
    expect(mockNavigate).toHaveBeenCalledWith('Locker', { screen: 'NewItem' });
  });
});
