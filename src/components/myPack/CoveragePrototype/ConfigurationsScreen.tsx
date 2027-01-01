import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, HelperText, IconButton, Text, TextInput } from 'react-native-paper';

import useStyles from './CoveragePrototype.styles';
import { useCoveragePrototype } from './coveragePrototype';
import useConfigurationDraft from './useConfigurationDraft';
import FieldGuideFormScreen from '../../ui/FieldGuideFormScreen';

function ConfigurationDraft({ onSave, onCancel }: { onSave: () => void; onCancel: () => void }) {
  const styles = useStyles();
  const draft = useConfigurationDraft(onSave);

  return (
    <View style={styles.panel}>
      <Text variant="titleMedium">New configuration</Text>
      <TextInput
        label="Configuration name"
        accessibilityLabel="Configuration name"
        placeholder="Summer overnight"
        value={draft.name}
        onChangeText={draft.setName}
        mode="outlined"
      />
      <Text variant="titleSmall">Requirements</Text>
      {draft.rows.map((row, index) => (
        <View key={index} style={styles.row}>
          <TextInput
            label="Tag"
            accessibilityLabel={`Requirement ${index + 1} tag`}
            value={row.tag}
            onChangeText={(tag) => draft.updateRow(index, { tag })}
            autoCapitalize="none"
            style={styles.tag}
            mode="outlined"
          />
          <TextInput
            label="Quantity"
            accessibilityLabel={`Requirement ${index + 1} quantity`}
            value={row.quantity}
            onChangeText={(quantity) => draft.updateRow(index, { quantity })}
            keyboardType="number-pad"
            style={styles.quantity}
            mode="outlined"
          />
          {draft.rows.length > 1 && (
            <IconButton
              icon="close"
              accessibilityLabel={`Remove requirement ${index + 1}`}
              onPress={() => draft.removeRow(index)}
            />
          )}
        </View>
      ))}
      <Button icon="plus" onPress={draft.addRow}>
        Add requirement
      </Button>
      {draft.error && <HelperText type="error">{draft.error}</HelperText>}
      <Button mode="contained" onPress={draft.submit}>
        Save and use in My Pack
      </Button>
      <Button onPress={onCancel}>Cancel</Button>
    </View>
  );
}

export function ConfigurationsScreen() {
  const styles = useStyles();
  const { goBack, navigate } = useNavigation();
  const { variant, configurations, active, activate } = useCoveragePrototype();
  const [creating, setCreating] = useState(false);
  const origin = variant === 'A' ? 'My Pack' : 'Settings';

  function openMyPack() {
    setCreating(false);
    goBack();
    navigate('MyPack', { screen: 'MyPackHome' });
  }

  return (
    <FieldGuideFormScreen title="Configurations" eyebrow={origin} backLabel={`Back to ${origin}`}>
      <View style={styles.body}>
        {configurations.map((configuration) => (
          <View style={styles.panel} key={configuration.name}>
            <Text variant="titleMedium">{configuration.name}</Text>
            <Text>
              {configuration.requirements
                .map(({ tag, minimum }) => `${tag} × ${minimum}`)
                .join(' · ')}
            </Text>
            {active === configuration ? (
              <Text style={styles.muted}>Active in My Pack</Text>
            ) : (
              <Button
                mode="outlined"
                onPress={() => {
                  activate(configuration);
                  openMyPack();
                }}>
                Use in My Pack
              </Button>
            )}
          </View>
        ))}
        {creating ? (
          <ConfigurationDraft onSave={openMyPack} onCancel={() => setCreating(false)} />
        ) : (
          <Button mode="contained" icon="plus" onPress={() => setCreating(true)}>
            New configuration
          </Button>
        )}
      </View>
    </FieldGuideFormScreen>
  );
}
