import React from "react";
import { View, StyleSheet, TouchableOpacity, ViewStyle } from "react-native";
import { Typography } from "./Typography";
import { colors, spacing } from "../theme";

export interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightElement?: React.ReactNode;
  variant?: "default" | "transparent";
  style?: ViewStyle;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  onBack,
  rightElement,
  variant = "default",
  style,
}) => {
  return (
    <View
      style={[styles.container, variant === "default" && styles.defaultContainer, style]}
    >
      <View style={styles.leftContainer}>
        {onBack && (
          <TouchableOpacity
            onPress={onBack}
            style={styles.backButton}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Typography variant="h2" color={colors.primary} style={styles.backIcon}>
              ‹
            </Typography>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.titleContainer}>
        <Typography variant="h2" align="center" numberOfLines={1}>
          {title}
        </Typography>
        {!!subtitle && (
          <Typography
            variant="caption"
            color={colors.textSecondary}
            align="center"
            numberOfLines={1}
            style={styles.subtitle}
          >
            {subtitle}
          </Typography>
        )}
      </View>

      <View style={styles.rightContainer}>{rightElement || null}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: 56,
    paddingVertical: spacing.xs + 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
  },
  defaultContainer: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  leftContainer: {
    minWidth: 44,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  backButton: {
    paddingRight: spacing.xs,
    justifyContent: "center",
    alignItems: "center",
  },
  backIcon: {
    fontSize: 32,
    lineHeight: 32,
    marginTop: -2,
  },
  titleContainer: {
    flex: 1,
    paddingHorizontal: spacing.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  subtitle: {
    marginTop: 2,
  },
  rightContainer: {
    minWidth: 44,
    justifyContent: "center",
    alignItems: "flex-end",
  },
});
