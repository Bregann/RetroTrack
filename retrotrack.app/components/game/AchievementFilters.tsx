import { Text, TouchableOpacity, View } from 'react-native';

import { gamePageStyles } from '@/styles/gamePage';

type Props = {
  hideUnlocked: boolean;
  showProgressionOnly: boolean;
  onToggleHideUnlocked: () => void;
  onToggleProgressionOnly: () => void;
};

export function AchievementFilters({
  hideUnlocked,
  showProgressionOnly,
  onToggleHideUnlocked,
  onToggleProgressionOnly,
}: Props) {
  return (
    <View style={gamePageStyles.filterBar}>
      <TouchableOpacity
        role="switch"
        aria-checked={hideUnlocked}
        style={[gamePageStyles.filterChip, hideUnlocked && gamePageStyles.filterChipActive]}
        onPress={onToggleHideUnlocked}
      >
        <Text
          style={[
            gamePageStyles.filterChipText,
            hideUnlocked && gamePageStyles.filterChipTextActive,
          ]}
        >
          Hide Unlocked
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        role="switch"
        aria-checked={showProgressionOnly}
        style={[
          gamePageStyles.filterChip,
          showProgressionOnly && gamePageStyles.filterChipActive,
        ]}
        onPress={onToggleProgressionOnly}
      >
        <Text
          style={[
            gamePageStyles.filterChipText,
            showProgressionOnly && gamePageStyles.filterChipTextActive,
          ]}
        >
          Progression Only
        </Text>
      </TouchableOpacity>
    </View>
  );
}
