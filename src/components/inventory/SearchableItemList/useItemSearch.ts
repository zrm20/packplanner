import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type TextInput,
  type View,
} from 'react-native';

import useWebKeyboardInset from './useWebKeyboardInset';
import { useSelector } from '../../../redux/reduxHooks';
import type { CategorizedItemListRef } from '../CategorizedItemList/CategorizedItemList';

export default function useItemSearch(data: Item[]) {
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [upperHeight, setUpperHeight] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const container = useRef<View>(null);
  const list = useRef<CategorizedItemListRef>(null);
  const input = useRef<TextInput>(null);
  const heights = useRef<Record<string, number>>({});
  const offset = useRef(0);
  const savedOffset = useRef(0);
  const restoreOffset = useRef<number | null>(null);
  const scrollToSearch = useRef(false);
  const navigation = useNavigation();
  const selectedPack = useSelector((state) => state.myPack.selectedPack);

  const done = useCallback(() => {
    input.current?.blur();
    Keyboard.dismiss();
  }, []);

  const reset = useCallback(() => {
    done();
    setQuery('');
    setExpanded(false);
  }, [done]);

  useEffect(() => navigation.addListener('blur', reset), [navigation, reset]);
  useEffect(() => {
    reset();
  }, [reset, selectedPack]);

  const webKeyboardInset = useWebKeyboardInset(container, expanded, viewportHeight);

  // Search is a view of the supplied list; quantities and totals keep their original source.
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = data.filter((item) =>
    words.every(
      (word) =>
        item.name.toLowerCase().includes(word) || (item.brand ?? '').toLowerCase().includes(word)
    )
  );

  function open() {
    savedOffset.current = offset.current;
    scrollToSearch.current = true;
    setExpanded(true);
  }

  function clear() {
    setQuery('');
    input.current?.focus();
  }

  function cancel() {
    restoreOffset.current = savedOffset.current;
    reset();
  }

  function focusSearch() {
    list.current?.scrollToOffset({ offset: upperHeight, animated: false });
  }

  function onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    offset.current = event.nativeEvent.contentOffset.y;
  }

  function onContentSizeChange() {
    if (restoreOffset.current !== null) {
      list.current?.scrollToOffset({ offset: restoreOffset.current, animated: false });
      restoreOffset.current = null;
    } else if (scrollToSearch.current) {
      focusSearch();
      scrollToSearch.current = false;
    }
  }

  function onHeaderLayout(key: string, event: LayoutChangeEvent) {
    heights.current[key] = event.nativeEvent.layout.height;
    setUpperHeight(Object.values(heights.current).reduce((sum, height) => sum + height, 0));
  }

  function onViewportLayout(event: LayoutChangeEvent) {
    setViewportHeight(event.nativeEvent.layout.height);
  }

  return {
    container,
    list,
    input,
    expanded,
    query,
    setQuery,
    matches,
    hasQuery: words.length > 0,
    webKeyboardInset,
    minContentHeight: expanded ? viewportHeight + upperHeight : undefined,
    open,
    clear,
    done,
    cancel,
    focusSearch,
    onScroll,
    onContentSizeChange,
    onHeaderLayout,
    onViewportLayout,
  };
}
