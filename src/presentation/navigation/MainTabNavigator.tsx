import { TouchableOpacity } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { MainTabParamList } from "./types";
import { ScreenNames } from "../screens/types";
import { TaskListScreen } from "../screens/tasks/TaskListScreen";
import { ProfileScreen } from "../screens/profile/ProfileScreen";
import { colors } from "@mytest/ui";

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
        tabBarIcon: ({ color, size, focused }) => {
          let iconName: keyof typeof Ionicons.glyphMap = "list";

          if (route.name === ScreenNames.TaskList) {
            iconName = focused ? "checkbox" : "checkbox-outline";
          } else if (route.name === ScreenNames.Profile) {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name={ScreenNames.TaskList}
        component={TaskListScreen}
        options={{
          tabBarLabel: "Tareas",
          tabBarButton: ({ delayLongPress, ...props }: any) => (
            <TouchableOpacity testID="tab-tasks" {...props} />
          ),
        }}
      />
      <Tab.Screen
        name={ScreenNames.Profile}
        component={ProfileScreen}
        options={{
          tabBarLabel: "Mi Perfil",
          tabBarButton: ({ delayLongPress, ...props }: any) => (
            <TouchableOpacity testID="tab-profile" {...props} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};
