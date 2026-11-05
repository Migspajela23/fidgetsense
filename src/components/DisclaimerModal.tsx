import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius } from '@/theme';

const points = [
  'NOT a medical diagnostic device',
  'Do not use for medical diagnosis or treatment',
  'Consult qualified healthcare professionals',
  'Clinical reference and research only',
];

type Props = {
  visible: boolean;
  onAccept(): void;
};

export function DisclaimerModal({ visible, onAccept }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.scrim}>
        <View style={styles.dialog}>
          <Text style={styles.title} accessibilityRole="header">
            Important notice
          </Text>
          <Text style={styles.intro}>
            FidgetSense is for research and informational purposes only.
          </Text>

          <View style={styles.points}>
            {points.map((point) => (
              <View key={point} style={styles.point}>
                <View style={styles.bullet} />
                <Text style={styles.pointText}>{point}</Text>
              </View>
            ))}
          </View>

          <Pressable
            style={({ pressed }) => [styles.accept, pressed && styles.acceptPressed]}
            accessibilityRole="button"
            accessibilityLabel="I understand & accept"
            onPress={onAccept}>
            <Text style={styles.acceptText}>I understand & accept</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: colors.scrim,
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    padding: 24,
    borderRadius: radius.panel,
    backgroundColor: colors.surface,
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 22,
    color: colors.ink,
  },
  intro: {
    marginTop: 8,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
  },
  points: {
    gap: 10,
    marginTop: 18,
    marginBottom: 24,
  },
  point: {
    flexDirection: 'row',
    gap: 10,
  },
  bullet: {
    width: 5,
    height: 5,
    marginTop: 8,
    borderRadius: 3,
    backgroundColor: colors.pine,
  },
  pointText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
  },
  accept: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    borderRadius: radius.control,
    backgroundColor: colors.pine,
  },
  acceptPressed: {
    backgroundColor: colors.pinePressed,
  },
  acceptText: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.onPine,
  },
});
