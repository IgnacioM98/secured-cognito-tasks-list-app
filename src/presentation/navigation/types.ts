import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { ScreenNames } from "../screens/types";

export type ScreenParamsList = {
  [ScreenNames.Login]: undefined;
  [ScreenNames.Register]: undefined;
  [ScreenNames.ConfirmRegister]: { email: string };
  [ScreenNames.ForgotPassword]: { email?: string } | undefined;
  [ScreenNames.TaskList]: undefined;
  [ScreenNames.CreateTask]: undefined;
  [ScreenNames.Profile]: undefined;
};

export type RootStackParamList = ScreenParamsList;

// Helpers para pantalla específica
export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

// Helpers para props individuales de pantallas de Auth
export type LoginScreenProps = RootStackScreenProps<ScreenNames.Login>;
export type RegisterScreenProps = RootStackScreenProps<ScreenNames.Register>;
export type ConfirmRegisterScreenProps = RootStackScreenProps<ScreenNames.ConfirmRegister>;
export type ForgotPasswordScreenProps = RootStackScreenProps<ScreenNames.ForgotPassword>;

// Helpers para props individuales de pantallas Principales
export type TaskListScreenProps = RootStackScreenProps<ScreenNames.TaskList>;
export type CreateTaskScreenProps = RootStackScreenProps<ScreenNames.CreateTask>;
export type ProfileScreenProps = RootStackScreenProps<ScreenNames.Profile>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
