import { StyleSheet, Text, View } from 'react-native';

export const NO_READING = '—';

type Props = {
  label: string;
  value: string;
};

/** One labelled number on Monitor, read out by screen readers as a single item. */
export function Reading({ label, value }: Props) {
  const spoken = value === NO_READING ? 'no reading' : value;
  return (
    <View style={styles.card} accessible accessibilityLabel={`${label}: ${spoken}`}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
  },
  label: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  value: {
    fontSize: 24,
    fontWeight: '600',
  },
});
