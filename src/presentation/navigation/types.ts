import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { ScreenNames } from "../screens/types";

export type MainTabParamList = {
  [ScreenNames.TaskList]: undefined;
  [ScreenNames.Profile]: undefined;
};

export type ScreenParamsList = {
  [ScreenNames.Login]: undefined;
  [ScreenNames.Register]: undefined;
  [ScreenNames.ConfirmRegister]: { email: string };
  [ScreenNames.ForgotPassword]: { email?: string } | undefined;
  [ScreenNames.MainTabs]: undefined;
  [ScreenNames.TaskList]: undefined;
  [ScreenNames.CreateTask]: undefined;
  [ScreenNames.Profile]: undefined;
};

export type RootStackParamList = ScreenParamsList;

// Helpers for specific screens of RootStack
export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

// Helpers for specific screen of Tabs
export type MainTabProps<T extends keyof MainTabParamList> = BottomTabScreenProps<
  MainTabParamList,
  T
>;

// Helpers for specific screens of Auth
export type LoginScreenProps = RootStackScreenProps<ScreenNames.Login>;
export type RegisterScreenProps = RootStackScreenProps<ScreenNames.Register>;
export type ConfirmRegisterScreenProps =
  RootStackScreenProps<ScreenNames.ConfirmRegister>;
export type ForgotPasswordScreenProps = RootStackScreenProps<ScreenNames.ForgotPassword>;

// Helpers for specific screens of Main
export type TaskListScreenProps = RootStackScreenProps<ScreenNames.TaskList>;
export type CreateTaskScreenProps = RootStackScreenProps<ScreenNames.CreateTask>;
export type ProfileScreenProps = RootStackScreenProps<ScreenNames.Profile>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
