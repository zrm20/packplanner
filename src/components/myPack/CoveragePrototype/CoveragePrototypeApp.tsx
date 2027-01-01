// Disposable walkthrough using the app's actual tabs, Locker items and My Pack list.
import { NavigationContainer } from '@react-navigation/native';
import { configureStore } from '@reduxjs/toolkit';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Provider as ThemeProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider as ReduxProvider } from 'react-redux';

import { Configuration, CoveragePrototypeContext, Variant } from './coveragePrototype';
import { AppAlert } from '../../ui';
import TabNavigator from '../../../navigation/TabNavigator/TabNavigator';
import { setInventory } from '../../../redux/inventorySlice';
import { rootReducer } from '../../../redux/store';
import { theme as lightTheme } from '../../../theme/theme';

function createSampleStore() {
  const store = configureStore({ reducer: rootReducer });
  store.dispatch(
    setInventory({
      inventory: [
        {
          id: 'jacket',
          brand: 'Ridgeline',
          name: 'Rain jacket',
          category: '05',
          weight: 0.31,
          tags: ['rain'],
        },
        {
          id: 'shirt',
          brand: 'Ridgeline',
          name: 'Base-layer shirt',
          category: '05',
          weight: 0.19,
          tags: ['base-layer'],
        },
        { id: 'tent', brand: 'High Meadow', name: 'Tent', category: '04', weight: 1.34 },
      ],
    })
  );
  return store;
}

export default function CoveragePrototypeApp({ theme }: { theme: typeof lightTheme }) {
  const [store] = useState(createSampleStore);
  const [configurations, setConfigurations] = useState<Configuration[]>([]);
  const [active, activate] = useState<Configuration>();
  const url = new URL(window.location.href);
  const variant: Variant = url.searchParams.get('variant') === 'B' ? 'B' : 'A';

  function save(configuration: Configuration) {
    setConfigurations((current) => [...current, configuration]);
    activate(configuration);
  }

  function switchVariant() {
    url.searchParams.set('variant', variant === 'A' ? 'B' : 'A');
    window.location.assign(url.href);
  }

  return (
    <ReduxProvider store={store}>
      <CoveragePrototypeContext.Provider
        value={{ variant, configurations, active, activate, save }}>
        <ThemeProvider theme={theme}>
          <SafeAreaProvider style={styles.body}>
            <NavigationContainer>
              <TabNavigator />
            </NavigationContainer>
            <View style={styles.controls}>
              <Button compact mode="outlined" onPress={switchVariant}>
                {variant === 'A' ? 'A · My Pack setup → B' : 'B · Settings setup → A'}
              </Button>
              <Button compact onPress={() => window.location.reload()}>
                Reset sample
              </Button>
            </View>
            <AppAlert />
          </SafeAreaProvider>
        </ThemeProvider>
      </CoveragePrototypeContext.Provider>
    </ReduxProvider>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  controls: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    padding: 6,
  },
});
