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

import { TaskListScreen } from "../screens/tasks/TaskListScreen";
import { CreateTaskScreen } from "../screens/tasks/CreateTaskScreen";
import { ProfileScreen } from "../screens/profile/ProfileScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          // Pantallas Autenticadas (Protegidas)
          <Stack.Group>
            <Stack.Screen
              name={ScreenNames.TaskList}
              component={TaskListScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name={ScreenNames.CreateTask}
              component={CreateTaskScreen}
              options={{
                headerShown: true,
                title: "Nueva Tarea",
                presentation: "modal",
              }}
            />
            <Stack.Screen
              name={ScreenNames.Profile}
              component={ProfileScreen}
              options={{ headerShown: true, title: "Mi Perfil" }}
            />
          </Stack.Group>
        ) : (
          // Pantallas de Autenticación (Públicas)
          <Stack.Group>
            <Stack.Screen name={ScreenNames.Login} component={LoginScreen} />
            <Stack.Screen
              name={ScreenNames.Register}
              component={RegisterScreen}
              options={{ headerShown: true, title: "Registro" }}
            />
            <Stack.Screen
              name={ScreenNames.ConfirmRegister}
              component={ConfirmRegisterScreen}
              options={{ headerShown: true, title: "Confirmar Cuenta" }}
            />
            <Stack.Screen
              name={ScreenNames.ForgotPassword}
              component={ForgotPasswordScreen}
              options={{ headerShown: true, title: "Recuperar Contraseña" }}
            />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
});
