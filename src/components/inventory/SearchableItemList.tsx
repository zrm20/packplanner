import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { FlatList, Keyboard, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import { Button, IconButton, Text, useTheme } from 'react-native-paper';

import { useSelector } from '../../redux/reduxHooks';
import CategorizedItemList, { ListHeaderSection } from './CategorizedItemList/CategorizedItemList';

interface Props {
  data: Item[];
  title: string;
  headerSections?: ListHeaderSection[];
  action?: React.ReactNode;
  empty?: React.ReactElement | null;
  openOnPress?: boolean;
}

// Search is a view of the supplied list; quantities and totals keep their original source.
export default function SearchableItemList(props: Props): JSX.Element {
  const container = useRef<View>(null);
  const [webKeyboardInset, setWebKeyboardInset] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [upperHeight, setUpperHeight] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const scrollToSearch = useRef(false);
  const list = useRef<FlatList<any>>(null);
  const input = useRef<TextInput>(null);
  const heights = useRef<Record<string, number>>({});
  const offset = useRef(0);
  const savedOffset = useRef(0);
  const restoreOffset = useRef<number | null>(null);
  const navigation = useNavigation();
  const selectedPack = useSelector((state) => state.myPack.selectedPack);
  const theme = useTheme();

  function reset() {
    input.current?.blur();
    Keyboard.dismiss();
    setQuery('');
    setExpanded(false);
  }

  useEffect(() => navigation.addListener('blur', reset), [navigation]);
  useEffect(() => {
    reset();
  }, [selectedPack]);

  // Safari keeps the layout viewport tall while its keyboard covers the bottom.
  // Shrink this list to the visible viewport without changing the app shell.
  useEffect(() => {
    if (Platform.OS !== 'web' || !expanded || !window.visualViewport) {
      setWebKeyboardInset(0);
      return;
    }
    const viewport = window.visualViewport;
    let active = true;
    const updateInset = () => {
      container.current?.measureInWindow((_x, y, _width, height) => {
        if (!active) return;
        setWebKeyboardInset(
          viewport.scale === 1 ? Math.max(0, y + height - viewport.height - viewport.offsetTop) : 0
        );
      });
    };
    updateInset();
    viewport.addEventListener('resize', updateInset);
    viewport.addEventListener('scroll', updateInset);
    return () => {
      active = false;
      viewport.removeEventListener('resize', updateInset);
      viewport.removeEventListener('scroll', updateInset);
    };
  }, [expanded, viewportHeight]);

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = props.data.filter((item) =>
    words.every(
      (word) =>
        item.name.toLowerCase().includes(word) || (item.brand ?? '').toLowerCase().includes(word)
    )
  );
  const clear = () => {
    setQuery('');
    input.current?.focus();
  };
  const done = () => {
    input.current?.blur();
    Keyboard.dismiss();
  };

  return (
    <View ref={container} style={{ flex: 1, width: '100%' }}>
      <KeyboardAvoidingView
        style={{ flex: 1, width: '100%', marginBottom: webKeyboardInset }}
        onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <CategorizedItemList
          listRef={list}
          data={matches}
          itemProps={{ openOnPress: props.openOnPress }}
          onScroll={(event) => {
            offset.current = event.nativeEvent.contentOffset.y;
          }}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingBottom: 24,
            minHeight: expanded ? viewportHeight + upperHeight : undefined,
          }}
          onContentSizeChange={() => {
            if (restoreOffset.current !== null) {
              list.current?.scrollToOffset({ offset: restoreOffset.current, animated: false });
              restoreOffset.current = null;
            } else if (scrollToSearch.current) {
              list.current?.scrollToOffset({ offset: upperHeight, animated: false });
              scrollToSearch.current = false;
            }
          }}
          headerSections={[
            ...(props.headerSections ?? []).map((section) => ({
              ...section,
              sticky: !expanded && section.sticky,
              element: (
                <View
                  onLayout={(event) => {
                    heights.current[section.key] = event.nativeEvent.layout.height;
                    setUpperHeight(
                      Object.values(heights.current).reduce((sum, height) => sum + height, 0)
                    );
                  }}>
                  {section.element}
                </View>
              ),
            })),
            {
              key: 'search',
              sticky: expanded,
              element: (
                <View
                  style={{
                    backgroundColor: theme.colors.background,
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                  }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text variant="headlineSmall" style={{ flex: 1 }}>
                      {props.title}
                    </Text>
                    {!expanded && (
                      <IconButton
                        icon="magnify"
                        accessibilityLabel="Search items"
                        onPress={() => {
                          savedOffset.current = offset.current;
                          scrollToSearch.current = true;
                          setExpanded(true);
                        }}
                      />
                    )}
                    {props.action}
                  </View>
                  {expanded && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                      <TextInput
                        ref={input}
                        autoFocus
                        accessibilityLabel="Search brand or item"
                        placeholder="Brand or item"
                        value={query}
                        onChangeText={setQuery}
                        returnKeyType="done"
                        onSubmitEditing={done}
                        onFocus={() =>
                          list.current?.scrollToOffset({ offset: upperHeight, animated: false })
                        }
                        style={{
                          flex: 1,
                          minWidth: 100,
                          height: 44,
                          fontSize: 16,
                          color: theme.colors.onSurface,
                          backgroundColor: theme.colors.surface,
                          paddingHorizontal: 8,
                          borderRadius: 8,
                        }}
                      />
                      <IconButton
                        icon="close"
                        accessibilityLabel="Clear search text"
                        onPress={clear}
                      />
                      <Button compact onPress={done}>
                        Done
                      </Button>
                      <Button
                        compact
                        accessibilityLabel="Cancel search"
                        onPress={() => {
                          restoreOffset.current = savedOffset.current;
                          reset();
                        }}>
                        Cancel
                      </Button>
                    </View>
                  )}
                </View>
              ),
            },
          ]}
          ListEmptyComponent={
            words.length ? (
              <View style={{ padding: 16 }}>
                <Text>No matching items</Text>
                <Button onPress={clear}>Clear search</Button>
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
