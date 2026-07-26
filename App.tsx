import { SafeAreaProvider } from "react-native-safe-area-context";
import { RootNavigator } from "./src/presentation/navigation/RootNavigator";
import { AuthProvider } from "./src/presentation/state/AuthContext";

import "./src/data/network/amplifyConfig";

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
