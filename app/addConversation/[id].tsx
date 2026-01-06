import { DBContext } from "@/providers/DBContext";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useContext, useEffect, useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";

export default function Index() {
  const { id: contactId, convId } = useLocalSearchParams();
  const isNew = !convId || convId === "new";

  const {
    addConversation,
    updateConversation,
    deleteConversation,
    conversations,
  } = useContext(DBContext) as any;
  const router = useRouter();

  const [showDateTimePicker, setShowDateTimePicker] = useState<
    "date" | "time" | false
  >(false);
  const [conversation, setConversation] = useState({
    timestamp: new Date(),
    title: "",
    description: "",
    notes: "",
    rating: "5",
  });

  // Load existing conversation data if editing
  useEffect(() => {
    if (!isNew && conversations && conversations.length > 0) {
      const existingConversation = conversations.find(
        (c: any) => c.id == convId
      );
      if (existingConversation) {
        // Parse datetime string as local time (format: "YYYY-MM-DD HH:MM:SS")
        const dateStr = existingConversation.datetime;
        let localDate = new Date();
        if (dateStr) {
          try {
            const [datePart, timePart] = dateStr.split(" ");
            if (datePart && timePart) {
              const [year, month, day] = datePart.split("-").map(Number);
              const [hours, minutes, seconds = 0] = timePart
                .split(":")
                .map(Number);
              localDate = new Date(
                year,
                month - 1,
                day,
                hours,
                minutes,
                seconds
              );
            }
          } catch (e) {
            // Fallback to current date if parsing fails
            console.error("Error parsing date:", e);
          }
        }

        setConversation({
          timestamp: localDate,
          title: existingConversation.title || "",
          description: existingConversation.description || "",
          notes: existingConversation.notes || "",
          rating: String(existingConversation.rating || "5"),
        });
      }
    }
  }, [convId, isNew, conversations]);

  const handleSave = () => {
    const conversationData = {
      ...conversation,
      rating: parseInt(conversation.rating) || 5,
    };
    if (isNew) {
      addConversation(contactId, conversationData);
    } else {
      updateConversation(convId, conversationData);
    }
    router.back();
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Conversation",
      "Are you sure you want to delete this conversation? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteConversation(convId);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Title"
        value={conversation.title}
        onChangeText={(text) =>
          setConversation((conversation) => ({ ...conversation, title: text }))
        }
      />
      <Text>{conversation.timestamp.toLocaleString()}</Text>
      {showDateTimePicker ? (
        <DateTimePicker
          testID="dateTimePicker"
          value={conversation.timestamp}
          mode={showDateTimePicker}
          is24Hour={true}
          onChange={(event, value) => {
            if (event.type === "set" && value) {
              let updatedTimestamp = new Date();
              if (showDateTimePicker === "date") {
                //update date part
                updatedTimestamp = new Date(value);
                updatedTimestamp.setHours(
                  conversation.timestamp.getHours(),
                  conversation.timestamp.getMinutes()
                );
              } else {
                //update time part
                updatedTimestamp = new Date(conversation.timestamp);
                updatedTimestamp.setHours(value.getHours(), value.getMinutes());
              }
              setConversation((conversation) => ({
                ...conversation,
                timestamp: updatedTimestamp,
              }));
            }
            setShowDateTimePicker(false);
          }}
        />
      ) : null}
      <Button title="Set date" onPress={() => setShowDateTimePicker("date")} />
      <Button title="Set time" onPress={() => setShowDateTimePicker("time")} />
      <TextInput
        style={styles.input}
        placeholder="Description"
        value={conversation.description}
        onChangeText={(text) =>
          setConversation((conversation) => ({
            ...conversation,
            description: text,
          }))
        }
      />
      <TextInput
        style={styles.input}
        placeholder="Notes"
        value={conversation.notes}
        onChangeText={(text) =>
          setConversation((conversation) => ({ ...conversation, notes: text }))
        }
      />
      <TextInput
        style={styles.input}
        inputMode="numeric"
        placeholder="Rating / 100"
        value={conversation.rating}
        onChangeText={(text) =>
          setConversation((conversation) => ({ ...conversation, rating: text }))
        }
      />
      <Button
        title={isNew ? "Add Conversation" : "Update Conversation"}
        onPress={handleSave}
      />
      {!isNew && (
        <Button
          title="Delete Conversation"
          color="#d32f2f"
          onPress={handleDelete}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 8,
    flex: 1,
    backgroundColor: "#FAEDCA",
  },

  row: {
    justifyContent: "flex-start", // LEFT align
    marginBottom: 16,
  },

  card: {
    borderWidth: 1,
    padding: 8,
    borderRadius: 4,
    height: 240,
    width: 180,
  },

  input: {
    height: 80,
    width: "100%",
  },

  text: {
    color: "#fff",
  },

  button: {
    position: "absolute",
    bottom: 120,
    right: 12,
    height: 96,
    width: 96,
    backgroundColor: "#254441",
    color: "white",
    borderRadius: "100%",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
