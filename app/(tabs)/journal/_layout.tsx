import { Stack } from "expo-router";
import { defaultStackScreenOptions } from "../../../constants/theme";
export default function JournalLayout() {
  return <Stack screenOptions={defaultStackScreenOptions}>
    <Stack.Screen name="index" options={{ title: "Tools", headerShown: false }} />
  </Stack>;
}
