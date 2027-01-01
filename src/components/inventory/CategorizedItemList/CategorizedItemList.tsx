import React, { useMemo } from 'react';
import { FlatList, FlatListProps, View } from 'react-native';
import { Icon, Surface, Text } from 'react-native-paper';

import useStyles from './CategorizedItemList.styles';
import { chartColors } from '../../../constants';
import { useSelector } from '../../../redux/reduxHooks';
import InventoryItem from '../InventoryItem/InventoryItem';

interface CategorizedItemListProps
  extends Pick<
    FlatListProps<CategoryGroup>,
    | 'ListHeaderComponent'
    | 'ListEmptyComponent'
    | 'onScroll'
    | 'scrollEventThrottle'
    | 'keyboardShouldPersistTaps'
    | 'automaticallyAdjustKeyboardInsets'
    | 'contentContainerStyle'
    | 'onContentSizeChange'
  > {
  listRef?: React.Ref<CategorizedItemListRef>;
  data: Item[];
  headerSections?: ListHeaderSection[];
  itemProps?: {
    disabled?: boolean;
    openOnPress?: boolean;
  };
}

export interface ListHeaderSection {
  key: string;
  element: React.ReactElement;
  sticky?: boolean;
}

interface CategoryGroup {
  categoryId: string;
  items: Item[];
}

type ListRow =
  | { type: 'header'; section: ListHeaderSection }
  | { type: 'empty' }
  | { type: 'category'; group: CategoryGroup; index: number };

export type CategorizedItemListRef = FlatList<ListRow>;

function CategoryHeader(props: { id: string; itemCount: number; color: string }): JSX.Element {
  const styles = useStyles();
  const category = useSelector((state) =>
    state.categories.categories.find((c) => c.id === props.id)
  );

  // Inventory and custom categories arrive in independent Firestore snapshots.
  // A category may also have been deleted while an item still references it.
  const label = category?.label ?? 'Misc';
  const icon = category?.icon ?? 'chart-bubble';

  return (
    <View style={styles.catHeader}>
      <View style={[styles.catIcon, { backgroundColor: props.color }]}>
        <Icon source={icon} size={13} color={styles.catIconGlyph.color as string} />
      </View>
      <Text variant="labelMedium" style={styles.catLabel}>
        {label}
      </Text>
      <Text variant="labelMedium" style={styles.catMeta}>
        {props.itemCount} {props.itemCount === 1 ? 'item' : 'items'}
      </Text>
    </View>
  );
}

function groupByCategory(data: Item[]): CategoryGroup[] {
  const sorted = [...data].sort((a, b) => {
    if (a.category < b.category) {
      return -1;
    }
    if (a.category > b.category) {
      return 1;
    }
    return 0;
  });

  const groups: CategoryGroup[] = [];
  for (const item of sorted) {
    const last = groups[groups.length - 1];
    if (last && last.categoryId === item.category) {
      last.items.push(item);
    } else {
      groups.push({ categoryId: item.category, items: [item] });
    }
  }
  return groups;
}

export default function CategorizedItemList(props: CategorizedItemListProps): JSX.Element {
  const { headerSections = [], itemProps, listRef, ...listProps } = props;
  const styles = useStyles();
  const categories = useSelector((state) => state.categories.categories);
  const groups = useMemo(() => groupByCategory(props.data), [props.data]);
  // Sticky content must be a direct list cell rather than nested in its header.
  const rows: ListRow[] = [
    ...headerSections.map((section): ListRow => ({ type: 'header', section })),
    ...groups.map((group, index): ListRow => ({ type: 'category', group, index })),
  ];
  // Header cells count as data, so FlatList won't render its empty component itself.
  if (headerSections.length && !groups.length) rows.push({ type: 'empty' });
  const headerOffset = props.ListHeaderComponent ? 1 : 0;
  const stickyHeaderIndices = headerSections.flatMap((section, index) =>
    section.sticky ? [index + headerOffset] : []
  );

  function colorForCategory(categoryId: string): string {
    const index = categories.findIndex((category) => category.id === categoryId);
    const paletteIndex = index >= 0 ? index : 0;
    return chartColors[paletteIndex % chartColors.length];
  }

  return (
    <FlatList<ListRow>
      ref={listRef}
      style={styles.list}
      contentContainerStyle={styles.content}
      keyExtractor={(row) =>
        row.type === 'header'
          ? `header:${row.section.key}`
          : row.type === 'empty'
          ? 'empty'
          : `category:${row.group.categoryId}`
      }
      renderItem={({ item: row }) => {
        if (row.type === 'header') return row.section.element;
        if (row.type === 'empty') {
          const Empty = props.ListEmptyComponent;
          return React.isValidElement(Empty) ? Empty : Empty ? <Empty /> : null;
        }
        const { group, index } = row;
        return (
          <View style={[styles.group, index === 0 ? undefined : styles.groupSpacing]}>
            <CategoryHeader
              id={group.categoryId}
              itemCount={group.items.length}
              color={colorForCategory(group.categoryId)}
            />
            <Surface style={styles.card} elevation={0}>
              {group.items.map((item, itemIndex) => (
                <InventoryItem
                  key={item.id}
                  item={item}
                  openOnPress={itemProps?.openOnPress ?? true}
                  disabled={itemProps?.disabled}
                  style={itemIndex === 0 ? styles.firstRowNoBorder : undefined}
                />
              ))}
            </Surface>
          </View>
        );
      }}
      {...listProps}
      stickyHeaderIndices={stickyHeaderIndices}
      data={rows}
    />
  );
}
