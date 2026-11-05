import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadow } from '@/theme';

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
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          <View style={styles.heading}>
            <View style={styles.headingTile}>
              <Ionicons name="warning-outline" size={28} color={colors.white} />
            </View>
            <View>
              <Text style={styles.title} accessibilityRole="header">
                Important Notice
              </Text>
              <Text style={styles.subtitle}>Please Read Carefully</Text>
            </View>
          </View>

          <View style={styles.body}>
            <View style={styles.notice}>
              <Text style={styles.intro}>
                <Text style={styles.strong}>FidgetSense</Text> is for research and informational
                purposes only.
              </Text>
              {points.map((point) => (
                <View key={point} style={styles.point}>
                  <View style={styles.pointTile}>
                    <Ionicons name="warning-outline" size={12} color={colors.white} />
                  </View>
                  <Text style={styles.pointText}>{point}</Text>
                </View>
              ))}
            </View>

            <Pressable
              style={styles.accept}
              accessibilityRole="button"
              accessibilityLabel="I Understand & Accept"
              onPress={onAccept}>
              <Text style={styles.acceptText}>I Understand & Accept</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  dialog: {
    ...shadow.md,
    overflow: 'hidden',
    width: '100%',
    maxWidth: 384,
    borderWidth: 2,
    borderColor: colors.slate200,
    borderRadius: radius.card,
    backgroundColor: colors.white,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 20,
    backgroundColor: colors.slate900,
  },
  headingTile: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
    borderRadius: radius.tile,
    backgroundColor: colors.amber500,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.45,
    textTransform: 'uppercase',
    color: colors.white,
  },
  subtitle: {
    fontSize: 12,
    letterSpacing: 0.3,
    color: colors.slate400,
  },
  body: {
    padding: 20,
    gap: 20,
  },
  notice: {
    gap: 10,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.amber300,
    borderRadius: radius.tile,
    backgroundColor: colors.amber50,
  },
  intro: {
    marginBottom: 2,
    fontSize: 12,
    lineHeight: 19,
    fontWeight: '500',
    color: colors.slate900,
  },
  strong: {
    fontWeight: '700',
  },
  point: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  pointTile: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: colors.amber500,
  },
  pointText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: colors.slate700,
  },
  accept: {
    ...shadow.md,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: radius.tile,
    backgroundColor: colors.teal600,
  },
  acceptText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.35,
    textTransform: 'uppercase',
    color: colors.white,
  },
});
