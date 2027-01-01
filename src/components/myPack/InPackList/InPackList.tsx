import React from 'react';
import { View, ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';

import useStyles from './InPackList.styles';
import { useInventory } from '../../../hooks';
import SearchableItemList from '../../inventory/SearchableItemList/SearchableItemList';
import { ListHeaderSection } from '../../inventory/CategorizedItemList/CategorizedItemList';

interface InPackListProps {
  style?: ViewStyle;
  headerSections?: ListHeaderSection[];
}

export default function InPackList(props: InPackListProps): JSX.Element {
  const styles = useStyles();
  const { itemsInPack } = useInventory();

  return (
    <View style={[styles.container, props.style]}>
      <SearchableItemList
        title="In my pack"
        data={itemsInPack}
        openOnPress={false}
        action={
          <Text variant="labelMedium" style={styles.meta}>
            {itemsInPack.length} {itemsInPack.length === 1 ? 'item' : 'items'}
          </Text>
        }
        headerSections={props.headerSections}
        empty={
          <Text variant="titleMedium" style={styles.emptyText}>
            No Items in Pack
          </Text>
        }
      />
    </View>
  );
}
