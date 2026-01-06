import { DBProvider } from "@/providers/DBContext";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <DBProvider>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#FAEDCA",
          },
          headerTitleStyle: {
            fontWeight: "bold",
            fontSize: 24,
          },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Reconnect" }} />
        <Stack.Screen name="addContact" options={{ title: "Add Contact" }} />
      </Stack>
    </DBProvider>
  );
}
