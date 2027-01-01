import React from 'react';
import { TextInput, View } from 'react-native';
import { Button, IconButton, Text } from 'react-native-paper';

import { styles, useSearchHeaderStyles } from './SearchableItemList.styles';

interface Props {
  title: string;
  action?: React.ReactNode;
  expanded: boolean;
  query: string;
  inputRef: React.Ref<TextInput>;
  onQueryChange: (query: string) => void;
  onOpen: () => void;
  onFocus: () => void;
  onClear: () => void;
  onDone: () => void;
  onCancel: () => void;
}

export default function ItemSearchHeader(props: Props): JSX.Element {
  const themedStyles = useSearchHeaderStyles();

  return (
    <View style={themedStyles.header}>
      <View style={styles.titleRow}>
        <Text variant="headlineSmall" style={styles.title}>
          {props.title}
        </Text>
        {!props.expanded && (
          <IconButton icon="magnify" accessibilityLabel="Search items" onPress={props.onOpen} />
        )}
        {props.action}
      </View>
      {props.expanded && (
        <View style={styles.searchRow}>
          <TextInput
            ref={props.inputRef}
            autoFocus
            accessibilityLabel="Search brand or item"
            placeholder="Brand or item"
            value={props.query}
            onChangeText={props.onQueryChange}
            returnKeyType="done"
            onSubmitEditing={props.onDone}
            onFocus={props.onFocus}
            style={themedStyles.input}
          />
          <IconButton icon="close" accessibilityLabel="Clear search text" onPress={props.onClear} />
          <Button compact onPress={props.onDone}>
            Done
          </Button>
          <Button compact accessibilityLabel="Cancel search" onPress={props.onCancel}>
            Cancel
          </Button>
        </View>
      )}
    </View>
  );
}
