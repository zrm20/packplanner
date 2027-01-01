import { StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },
  content: {
    paddingBottom: 24,
  },
  empty: {
    padding: 16,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    flex: 1,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  input: {
    flex: 1,
    minWidth: 100,
    height: 44,
    fontSize: 16,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
});

export function listLayoutStyles(webKeyboardInset: number, minContentHeight?: number) {
  return {
    keyboard: [styles.container, { marginBottom: webKeyboardInset }],
    content: [styles.content, { minHeight: minContentHeight }],
  };
}

export function useSearchHeaderStyles() {
  const { colors } = useTheme();

  return {
    header: [styles.header, { backgroundColor: colors.background }],
    input: [styles.input, { color: colors.onSurface, backgroundColor: colors.surface }],
  };
}
