
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="register"
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="login"
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="NewPatientScreen"
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="CaseNotesScreen"
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="WorkspaceScreen"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}
