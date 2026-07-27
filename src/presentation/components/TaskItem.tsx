import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Task } from "../../domain/entities/Task";
import { Button, Card, Typography, colors } from "@mytest/ui";

export interface TaskItemProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggleComplete,
  onDelete,
}) => {
  return (
    <Card style={styles.taskCard}>
      <View style={styles.taskContent}>
        <TouchableOpacity
          style={[styles.checkbox, task.completed && styles.checkboxCompleted]}
          onPress={() => onToggleComplete(task.id)}
          activeOpacity={0.7}
        >
          {task.completed && (
            <Typography variant="caption" style={styles.checkmarkText}>
              ✓
            </Typography>
          )}
        </TouchableOpacity>

        <View style={styles.taskDetails}>
          <Typography
            variant="body"
            style={task.completed ? styles.titleCompleted : styles.titleActive}
          >
            {task.title}
          </Typography>

          {!!task.description && (
            <Typography
              variant="caption"
              color={colors.textSecondary}
              style={styles.taskDescription}
            >
              {task.description}
            </Typography>
          )}
        </View>

        <Button
          variant="ghost"
          size="small"
          onPress={() => onDelete(task.id)}
          icon={<Ionicons name="trash-outline" size={20} color={colors.danger} />}
        />
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  taskCard: {
    marginBottom: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  taskContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  checkboxCompleted: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkmarkText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
  },
  taskDetails: {
    flex: 1,
  },
  titleActive: {
    color: colors.textPrimary,
    fontWeight: "500",
  },
  titleCompleted: {
    color: colors.textMuted,
    textDecorationLine: "line-through",
  },
  taskDescription: {
    marginTop: 4,
  },
});
