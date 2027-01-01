import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import useStyles from './CoveragePrototype.styles';
import { saveSampleItem } from './coveragePrototype';
import { useInventory } from '../../../hooks';
import type { MyPackStackParamList } from '../../../navigation/navigation.types';
import { useDispatch } from '../../../redux/reduxHooks';
import InventoryForm from '../../inventory/InventoryForm/InventoryForm';
import FieldGuideFormScreen from '../../ui/FieldGuideFormScreen';

export function PickPlannedGearScreen({
  navigation,
  route,
}: NativeStackScreenProps<MyPackStackParamList, 'PrototypePickGear'>) {
  const styles = useStyles();
  const { tag } = route.params;
  const { itemsInPack } = useInventory();
  const candidates = itemsInPack.filter((item) => !item.tags?.includes(tag));

  return (
    <FieldGuideFormScreen
      title="Tag planned gear"
      eyebrow="My Pack / Coverage"
      backLabel="Back to coverage">
      <View style={styles.body}>
        <Text>Choose an item in your pack plan to give it the {tag} tag.</Text>
        {candidates.map((item) => (
          <View key={item.id} style={styles.panel}>
            <Text variant="titleMedium">
              {item.name} × {item.qty}
            </Text>
            <Text style={styles.muted}>{item.tags?.join(', ') || 'No tags'}</Text>
            <Button
              mode="outlined"
              onPress={() => navigation.navigate('PrototypeGear', { tag, item })}>
              Edit {item.name}
            </Button>
          </View>
        ))}
        {!candidates.length && <Text>No planned gear is missing this tag.</Text>}
      </View>
    </FieldGuideFormScreen>
  );
}

export function GapItemScreen({
  navigation,
  route,
}: NativeStackScreenProps<MyPackStackParamList, 'PrototypeGear'>) {
  const styles = useStyles();
  const dispatch = useDispatch();
  const { item, tag } = route.params;

  function submit(values: ItemFormData) {
    dispatch(saveSampleItem(values, item?.id));

    if (item) {
      navigation.pop(2);
    } else {
      navigation.goBack();
    }
  }

  return (
    <FieldGuideFormScreen
      title={item ? 'Edit item' : 'Add item'}
      eyebrow="Locker / From coverage"
      backLabel={item ? 'Back to planned gear' : 'Back to coverage'}>
      <View style={styles.body}>
        <Text>
          {item
            ? `Add ${tag} in Tags to count this planned item toward the requirement.`
            : `Add ${tag} in Tags. Once saved, add the new Locker item to your pack plan from coverage.`}
        </Text>
        <InventoryForm
          initialValues={item}
          onSubmit={submit}
          suggestedTag={tag}
          submitText={item ? 'Save changes and return' : 'Add item and return'}
        />
      </View>
    </FieldGuideFormScreen>
  );
}
