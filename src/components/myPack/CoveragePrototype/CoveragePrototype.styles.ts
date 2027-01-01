import { StyleSheet } from 'react-native';

import { useTheme } from '../../../theme';

export default function useStyles() {
  const { colors, space, roundness } = useTheme();

  return StyleSheet.create({
    body: {
      gap: space[3],
      padding: space[3],
    },
    panel: {
      backgroundColor: colors.surface,
      borderColor: colors.outlineVariant,
      borderRadius: roundness * 3,
      borderWidth: 1,
      gap: space[2],
      padding: space[3],
    },
    entry: {
      marginHorizontal: space[3],
      marginTop: space[2],
    },
    row: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: space[2],
      justifyContent: 'space-between',
    },
    actions: {
      alignItems: 'flex-start',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: space[2],
    },
    muted: { color: colors.onSurfaceVariant },
    tag: { flex: 1 },
    quantity: { width: 92 },
  });
}
