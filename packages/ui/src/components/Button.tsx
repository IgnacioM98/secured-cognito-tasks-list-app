import React from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacityProps,
  TextStyle,
  ViewStyle,
} from "react-native";
import { colors, borderRadii, spacing, typography } from "../theme";

export interface ButtonProps extends TouchableOpacityProps {
  title?: string;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "small" | "medium";
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = "primary",
  size = "medium",
  loading = false,
  disabled = false,
  icon,
  iconPosition = "left",
  style,
  textStyle,
  ...props
}) => {
  const getContainerStyle = (): ViewStyle => {
    switch (variant) {
      case "secondary":
        return styles.secondaryContainer;
      case "outline":
        return styles.outlineContainer;
      case "ghost":
        return styles.ghostContainer;
      case "primary":
      default:
        return styles.primaryContainer;
    }
  };

  const getTextStyle = (): TextStyle => {
    switch (variant) {
      case "secondary":
        return styles.secondaryText;
      case "outline":
        return styles.outlineText;
      case "ghost":
        return styles.ghostText;
      case "primary":
      default:
        return styles.primaryText;
    }
  };

  const isIconOnly = !!icon && !title;

  return (
    <TouchableOpacity
      style={[
        styles.baseContainer,
        size === "small" && styles.smallContainer,
        isIconOnly && (size === "small" ? styles.iconOnlySmall : styles.iconOnlyMedium),
        getContainerStyle(),
        (disabled || loading) && styles.disabled,
        style,
      ]}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "primary" ? colors.white : colors.primary}
        />
      ) : (
        <>
          {iconPosition === "left" && icon}
          {!!title && (
            <Text
              style={[
                getTextStyle(),
                size === "small" && styles.smallText,
                !!icon && iconPosition === "left" && styles.textWithLeftIcon,
                !!icon && iconPosition === "right" && styles.textWithRightIcon,
                textStyle,
              ]}
            >
              {title}
            </Text>
          )}
          {iconPosition === "right" && icon}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  baseContainer: {
    paddingVertical: spacing.md - 2,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadii.md,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  smallContainer: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: borderRadii.sm,
  },
  iconOnlySmall: {
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: spacing.xs,
  },
  iconOnlyMedium: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
  },
  smallText: {
    fontSize: 14,
    lineHeight: 18,
  },
  textWithLeftIcon: {
    marginLeft: spacing.xs + 2,
  },
  textWithRightIcon: {
    marginRight: spacing.xs + 2,
  },
  primaryContainer: {
    backgroundColor: colors.primary,
  },
  secondaryContainer: {
    backgroundColor: colors.primaryLight,
  },
  outlineContainer: {
    backgroundColor: colors.transparent,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  ghostContainer: {
    backgroundColor: colors.transparent,
  },
  primaryText: {
    ...typography.button,
    color: colors.white,
  },
  secondaryText: {
    ...typography.button,
    color: colors.primary,
  },
  outlineText: {
    ...typography.button,
    color: colors.primary,
  },
  ghostText: {
    ...typography.button,
    color: colors.primary,
  },
  disabled: {
    opacity: 0.6,
  },
});
