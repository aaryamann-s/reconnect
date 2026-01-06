import ContactCard from "@/components/ContactCard";
import { DBContext } from "@/providers/DBContext";
import { Link, useRouter } from "expo-router";
import { useContext, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function Index() {
  const { contacts, conversations } = useContext(DBContext);
  console.log("contacts length", contacts.length);
  const router = useRouter();

  const [searchInput, setSearchInput] = useState("");

  // Helper function to calculate next contact date for sorting
  const calculateNextContactDate = (item: any, lastContacted: string) => {
    if (lastContacted === "Never") {
      return new Date(0); // Sort "Never" contacts first (most urgent)
    }

    try {
      // Parse the last_contacted datetime string
      const [datePart, timePart] = lastContacted.split(" ");
      const [year, month, day] = datePart.split("-").map(Number);
      const [hours = 0, minutes = 0, seconds = 0] = (timePart || "00:00:00")
        .split(":")
        .map(Number);
      const lastContactDate = new Date(
        year,
        month - 1,
        day,
        hours,
        minutes,
        seconds
      );

      // Calculate next contact date based on interval
      const nextContactDate = new Date(lastContactDate);
      switch (item.interval_label) {
        case "DAY":
          nextContactDate.setDate(
            nextContactDate.getDate() + item.interval_num
          );
          break;
        case "WEEK":
          nextContactDate.setDate(
            nextContactDate.getDate() + item.interval_num * 7
          );
          break;
        case "MONTH":
          nextContactDate.setMonth(
            nextContactDate.getMonth() + item.interval_num
          );
          break;
        case "YEAR":
          nextContactDate.setFullYear(
            nextContactDate.getFullYear() + item.interval_num
          );
          break;
      }

      return nextContactDate;
    } catch (e) {
      return new Date(0); // Fallback to sort first if parsing fails
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={contacts
          .filter((item) =>
            item.label.toLowerCase().includes(searchInput.toLowerCase())
          )
          .map((item) => {
            const last_contacted =
              conversations
                .filter((conv) => conv.contactId == item.id)
                .sort(
                  (a, b) => Date.parse(b.datetime) - Date.parse(a.datetime)
                )?.[0]?.datetime || "Never";
            return {
              ...item,
              last_contacted,
            };
          })
          .sort((a, b) => {
            const nextDateA = calculateNextContactDate(a, a.last_contacted);
            const nextDateB = calculateNextContactDate(b, b.last_contacted);
            // Sort by next contact date (earliest first, overdue contacts appear first)
            return nextDateA.getTime() - nextDateB.getTime();
          })}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={({ item, index }) => (
          <Link href={"/contact/" + item.id}>
            <ContactCard
              label={item.label}
              relation={item.relation}
              interval_num={item.interval_num}
              interval_label={item.interval_label}
              last_contacted={item.last_contacted}
              index={index}
            />
          </Link>
        )}
        columnWrapperStyle={styles.row}
      />

      <View style={styles.searchbar}>
        <TextInput
          placeholder="Search"
          value={searchInput}
          onChangeText={(text) => setSearchInput(text)}
        />
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => {
          router.push(`/addContact/new` as any);
        }}
      >
        <Text style={styles.buttonText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 8,
    flex: 1,
    backgroundColor: "#FAEDCA",
    height: 200,
    overflowY: "scroll",
  },

  row: {
    justifyContent: "flex-start", // LEFT align
    marginBottom: 16,
    paddingHorizontal: 8,
    gap: 16,
  },

  searchbar: {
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
    height: 64,
    width: 64,
    backgroundColor: "#254441",
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buttonText: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "300",
  },
});
