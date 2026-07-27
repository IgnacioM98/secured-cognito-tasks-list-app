import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NavigationContainer } from "@react-navigation/native";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { RootStackParamList } from "./types";
import { ScreenNames } from "../screens/types";
import { useAuth } from "../state/AuthContext";

import { LoginScreen } from "../screens/auth/LoginScreen";
import { RegisterScreen } from "../screens/auth/RegisterScreen";
import { ConfirmRegisterScreen } from "../screens/auth/ConfirmRegisterScreen";
import { ForgotPasswordScreen } from "../screens/auth/ForgotPasswordScreen";

import { MainTabNavigator } from "./MainTabNavigator";
import { CreateTaskScreen } from "../screens/tasks/CreateTaskScreen";
import { colors } from "@mytest/ui";

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const renderRoutes = () => {
    if (isAuthenticated) {
      return (
        <Stack.Group>
          <Stack.Screen
            name={ScreenNames.MainTabs}
            component={MainTabNavigator}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name={ScreenNames.CreateTask}
            component={CreateTaskScreen}
            options={{
              headerShown: false,
              presentation: "modal",
            }}
          />
        </Stack.Group>
      );
    } else {
      return (
        <Stack.Group>
          <Stack.Screen name={ScreenNames.Login} component={LoginScreen} />
          <Stack.Screen
            name={ScreenNames.Register}
            component={RegisterScreen}
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen
            name={ScreenNames.ConfirmRegister}
            component={ConfirmRegisterScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name={ScreenNames.ForgotPassword}
            component={ForgotPasswordScreen}
            options={{
              headerShown: false,
            }}
          />
        </Stack.Group>
      );
    }
  };

  const routes = renderRoutes();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>{routes}</Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
  },
});
