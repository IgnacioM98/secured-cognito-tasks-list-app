import React from "react";
import { View, StyleSheet, ViewProps, ViewStyle } from "react-native";
import { colors, borderRadii, spacing } from "../theme";

export interface CardProps extends ViewProps {
  style?: ViewStyle;
}

export const Card: React.FC<CardProps> = ({ style, children, ...props }) => {
  return (
    <View style={[styles.card, style]} {...props}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadii.lg,
    padding: spacing.lg,
    marginVertical: spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
