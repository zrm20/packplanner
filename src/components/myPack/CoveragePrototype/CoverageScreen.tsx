import { useNavigation } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import useStyles from './CoveragePrototype.styles';
import { Requirement, useCoveragePrototype } from './coveragePrototype';
import { useInventory } from '../../../hooks';
import type { MyPackStackParamList } from '../../../navigation/navigation.types';
import InventoryItem from '../../inventory/InventoryItem/InventoryItem';
import FieldGuideFormScreen from '../../ui/FieldGuideFormScreen';

function useCoverage() {
  const { active } = useCoveragePrototype();
  const { inventory, itemsInPack } = useInventory();
  const requirements = (active?.requirements ?? []).map((requirement) => {
    const matching = itemsInPack.filter((item) => item.tags?.includes(requirement.tag));
    const count = matching.reduce((total, item) => total + item.qty, 0);

    return {
      ...requirement,
      count,
      matching,
      gap: Math.max(requirement.minimum - count, 0),
      available: inventory.filter((item) => item.qty === 0 && item.tags?.includes(requirement.tag)),
    };
  });
  return { active, requirements };
}

type CoveredRequirement = Requirement & {
  count: number;
  gap: number;
  matching: Item[];
  available: Item[];
};

function RequirementHeading({ requirement }: { requirement: CoveredRequirement }) {
  const styles = useStyles();
  const { tag, count, minimum, gap } = requirement;
  const status = gap === 0 ? 'Met' : count === 0 ? 'Missing' : 'Partial';

  return (
    <View style={styles.row}>
      <Text variant="titleMedium">{tag}</Text>
      <Text variant="labelLarge">
        {count}/{minimum} · {status}
      </Text>
    </View>
  );
}

function RequirementDetail({ requirement }: { requirement: CoveredRequirement }) {
  const styles = useStyles();
  const { navigate } = useNavigation();
  const { tag, matching, available, gap } = requirement;

  return (
    <View style={styles.panel}>
      <RequirementHeading requirement={requirement} />
      {matching.length === 0 ? (
        <Text style={styles.muted}>No planned gear has the {tag} tag.</Text>
      ) : (
        matching.map((item) => (
          <Text key={item.id}>
            {item.name} × {item.qty}
          </Text>
        ))
      )}
      {gap > 0 && (
        <>
          {available.length > 0 && (
            <>
              <Text variant="titleSmall">Matching Locker gear</Text>
              {available.map((item) => (
                <InventoryItem key={item.id} item={item} openOnPress={false} />
              ))}
            </>
          )}
          <View style={styles.actions}>
            <Button
              mode="outlined"
              onPress={() => navigate('MyPack', { screen: 'PrototypePickGear', params: { tag } })}>
              Tag planned gear
            </Button>
            <Button
              mode="outlined"
              onPress={() => navigate('MyPack', { screen: 'PrototypeGear', params: { tag } })}>
              Create Locker item
            </Button>
          </View>
        </>
      )}
    </View>
  );
}

export function CoverageScreen() {
  const styles = useStyles();
  const { navigate } = useNavigation();
  const { variant } = useCoveragePrototype();
  const { active, requirements } = useCoverage();
  const gaps = requirements.filter((requirement) => requirement.gap > 0);
  const met = requirements.filter((requirement) => requirement.gap === 0);

  function summaryRow(requirement: CoveredRequirement) {
    return (
      <View style={styles.panel} key={requirement.tag}>
        <RequirementHeading requirement={requirement} />
        <Text style={styles.muted}>
          {requirement.matching.length > 0
            ? requirement.matching.map((item) => `${item.name} × ${item.qty}`).join(' · ')
            : 'No matching planned gear'}
        </Text>
        <Button
          compact
          onPress={() =>
            navigate('MyPack', { screen: 'PrototypeRequirement', params: { tag: requirement.tag } })
          }>
          {requirement.gap > 0 ? `Fill ${requirement.tag} gap` : `View ${requirement.tag} matches`}
        </Button>
      </View>
    );
  }

  return (
    <FieldGuideFormScreen
      title="Configuration coverage"
      eyebrow="My Pack"
      backLabel="Back to My Pack">
      <View style={styles.body}>
        <Text variant="headlineSmall">{active?.name ?? 'No active configuration'}</Text>
        <Text style={styles.muted}>Coverage counts matching units in your pack plan.</Text>
        {variant === 'A' ? (
          requirements.map((requirement) => (
            <RequirementDetail key={requirement.tag} requirement={requirement} />
          ))
        ) : (
          <>
            {gaps.length > 0 && <Text variant="titleMedium">Needs gear</Text>}
            {gaps.map(summaryRow)}
            {met.length > 0 && <Text variant="titleMedium">Requirements met</Text>}
            {met.map(summaryRow)}
          </>
        )}
      </View>
    </FieldGuideFormScreen>
  );
}

export function RequirementScreen({
  route,
}: NativeStackScreenProps<MyPackStackParamList, 'PrototypeRequirement'>) {
  const styles = useStyles();
  const { active, requirements } = useCoverage();
  const requirement = requirements.find(({ tag }) => tag === route.params.tag);

  return (
    <FieldGuideFormScreen
      title={route.params.tag}
      eyebrow={`${active?.name} / Coverage`}
      backLabel="Back to configuration coverage">
      <View style={styles.body}>
        {requirement && <RequirementDetail requirement={requirement} />}
      </View>
    </FieldGuideFormScreen>
  );
}
