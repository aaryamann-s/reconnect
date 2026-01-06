import { DBContext } from "@/providers/DBContext";
import { Picker } from "@react-native-picker/picker";
import { Text } from "@react-navigation/elements";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useContext, useEffect, useState } from "react";
import { Alert, Button, StyleSheet, TextInput, View } from "react-native";

const interval_labels = ["DAY", "WEEK", "MONTH", "YEAR"];

export default function Index() {
  const pickImageAsync = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      console.log(result);
    } else {
      alert("You did not select any image.");
    }
  };
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const isNew = id === "new";

  const { addContact, updateContact, deleteContact, contacts } = useContext(
    DBContext
  ) as any;
  const [contact, setContact] = useState({
    label: "",
    relation: "",
    notes: "",
    interval_num: "1",
    interval_label: "WEEK",
  });

  // Load existing contact data if editing
  useEffect(() => {
    if (!isNew && contacts && contacts.length > 0) {
      const existingContact = contacts.find((c: any) => c.id == id);
      if (existingContact) {
        setContact({
          label: existingContact.label || "",
          relation: existingContact.relation || "",
          notes: existingContact.notes || "",
          interval_num: String(existingContact.interval_num || "1"),
          interval_label: existingContact.interval_label || "WEEK",
        });
      }
    }
  }, [id, isNew, contacts]);

  const handleSave = () => {
    if (isNew) {
      addContact(contact);
    } else {
      updateContact(id, contact);
    }
    router.back();
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Contact",
      "Are you sure you want to delete this contact? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteContact(id);
            router.replace("/" as any);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Name"
        value={contact.label}
        onChangeText={(text) =>
          setContact((contact) => ({ ...contact, label: text }))
        }
      />
      <TextInput
        style={styles.input}
        placeholder="Relation"
        value={contact.relation}
        onChangeText={(text) =>
          setContact((contact) => ({ ...contact, relation: text }))
        }
      />
      <TextInput
        style={styles.input}
        placeholder="Notes"
        value={contact.notes}
        onChangeText={(text) =>
          setContact((contact) => ({ ...contact, notes: text }))
        }
      />
      <Text>Contact every:</Text>
      <TextInput
        style={styles.input}
        inputMode="numeric"
        value={contact.interval_num}
        onChangeText={(text) =>
          setContact((contact) => ({ ...contact, interval_num: text }))
        }
      />
      <Picker
        selectedValue={contact.interval_label}
        onValueChange={(itemValue, itemIndex) =>
          setContact((contact) => ({ ...contact, interval_label: itemValue }))
        }
      >
        {interval_labels.map((label) => (
          <Picker.Item key={label} label={label} value={label} />
        ))}
      </Picker>
      <Button
        title={isNew ? "Add Contact" : "Update Contact"}
        onPress={handleSave}
      />
      {!isNew && (
        <Button title="Delete Contact" color="#d32f2f" onPress={handleDelete} />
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
