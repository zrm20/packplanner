import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { View } from 'react-native';
import { IconButton, ActivityIndicator } from 'react-native-paper';

import useStyles from './InventoryList.styles';
import { useInventory } from '../../../hooks';
import SearchableItemList from '../SearchableItemList/SearchableItemList';

export default function InventoryList({ children }: React.PropsWithChildren): JSX.Element {
  const styles = useStyles();
  const { navigate } = useNavigation();
  const { inventory, isLoading } = useInventory();

  return (
    <View style={styles.container}>
      <SearchableItemList
        title="Inventory"
        data={isLoading ? [] : inventory}
        headerSections={[{ key: 'packs', element: <>{children}</> }]}
        action={
          <IconButton
            accessibilityLabel="Add item"
            icon="plus"
            size={16}
            mode="outlined"
            style={styles.addButton}
            onPress={() => navigate('Locker', { screen: 'NewItem' })}
          />
        }
        empty={isLoading ? <ActivityIndicator /> : null}
      />
    </View>
  );
}
