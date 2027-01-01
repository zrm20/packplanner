import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import useStyles from './CoveragePrototype.styles';
import { useCoveragePrototype } from './coveragePrototype';

export function CoverageEntry() {
  const styles = useStyles();
  const { navigate } = useNavigation();
  const { active, variant } = useCoveragePrototype();
  const configurationLabel = active ? 'Change configuration' : 'Create a configuration';

  return (
    <View style={[styles.panel, styles.entry]}>
      <Text variant="titleMedium">Active configuration</Text>
      <Text variant="bodyMedium">{active?.name ?? 'No configuration selected'}</Text>
      {active && (
        <Button
          mode="contained"
          onPress={() => navigate('MyPack', { screen: 'PrototypeCoverage' })}>
          View coverage
        </Button>
      )}
      {variant === 'A' ? (
        <Button
          mode="outlined"
          onPress={() => navigate('MyPack', { screen: 'PrototypeConfigurations' })}>
          {configurationLabel}
        </Button>
      ) : (
        <Button mode="text" onPress={() => navigate('Settings', { screen: 'SettingsHome' })}>
          {configurationLabel} in Settings
        </Button>
      )}
      <Button mode="text" icon="locker" onPress={() => navigate('Locker', { screen: 'Inventory' })}>
        Add gear from Locker
      </Button>
    </View>
  );
}
