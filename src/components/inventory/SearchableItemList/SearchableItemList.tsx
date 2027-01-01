import React from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import ItemSearchHeader from './ItemSearchHeader';
import { listLayoutStyles, styles } from './SearchableItemList.styles';
import useItemSearch from './useItemSearch';
import CategorizedItemList, { ListHeaderSection } from '../CategorizedItemList/CategorizedItemList';

interface Props {
  data: Item[];
  title: string;
  headerSections?: ListHeaderSection[];
  action?: React.ReactNode;
  empty?: React.ReactElement | null;
  openOnPress?: boolean;
}

export default function SearchableItemList(props: Props): JSX.Element {
  const search = useItemSearch(props.data);
  const layout = listLayoutStyles(search.webKeyboardInset, search.minContentHeight);

  return (
    <View ref={search.container} style={styles.container}>
      <KeyboardAvoidingView
        style={layout.keyboard}
        onLayout={search.onViewportLayout}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <CategorizedItemList
          listRef={search.list}
          data={search.matches}
          itemProps={{ openOnPress: props.openOnPress }}
          onScroll={search.onScroll}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={layout.content}
          onContentSizeChange={search.onContentSizeChange}
          headerSections={[
            ...(props.headerSections ?? []).map((section) => ({
              ...section,
              sticky: !search.expanded && section.sticky,
              element: (
                <View onLayout={(event) => search.onHeaderLayout(section.key, event)}>
                  {section.element}
                </View>
              ),
            })),
            {
              key: 'search',
              sticky: search.expanded,
              element: (
                <ItemSearchHeader
                  title={props.title}
                  action={props.action}
                  expanded={search.expanded}
                  query={search.query}
                  inputRef={search.input}
                  onQueryChange={search.setQuery}
                  onOpen={search.open}
                  onFocus={search.focusSearch}
                  onClear={search.clear}
                  onDone={search.done}
                  onCancel={search.cancel}
                />
              ),
            },
          ]}
          ListEmptyComponent={
            search.hasQuery ? (
              <View style={styles.empty}>
                <Text>No matching items</Text>
                <Button onPress={search.clear}>Clear search</Button>
              </View>
            ) : (
              props.empty
            )
          }
        />
      </KeyboardAvoidingView>
    </View>
  );
}
