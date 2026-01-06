import { DBContext } from "@/providers/DBContext";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useContext, useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Index() {
  const { id } = useLocalSearchParams();
  const navigation = useNavigation();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"info" | "conversations">("info");
  const dbContext = useContext(DBContext) as any;
  const contacts = dbContext?.contacts || [];
  const allConversations = dbContext?.conversations || [];
  const contact = contacts.find((item: any) => item.id == id);
  const conversations = allConversations.filter(
    (conv: any) => conv.contactId == id
  );

  useEffect(() => {
    if (id && contact) {
      navigation.setOptions({
        title: contact.label || `Contact: ${id}`,
      });
    }
  }, [id, contact, navigation]);

  const lastContacted =
    conversations.sort(
      (a: any, b: any) => Date.parse(b.datetime) - Date.parse(a.datetime)
    )?.[0]?.datetime || "Never";

  return (
    <View style={styles.container}>
      {/* Tab Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "info" && styles.activeTab]}
          onPress={() => setActiveTab("info")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "info" && styles.activeTabText,
            ]}
          >
            Info
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "conversations" && styles.activeTab,
          ]}
          onPress={() => setActiveTab("conversations")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "conversations" && styles.activeTabText,
            ]}
          >
            Conversations
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <ScrollView style={styles.content}>
        {activeTab === "info" ? (
          <View style={styles.infoContent}>
            <Text style={styles.text}>Name: {contact?.label}</Text>
            <Text style={styles.text}>
              Desired Contact frequency: Every {contact?.interval_num}{" "}
              {contact?.interval_label}
            </Text>
            <Text style={styles.text}>Notes: {contact?.notes}</Text>
            <Text style={styles.text}>Last contacted: {lastContacted}</Text>
          </View>
        ) : (
          <View style={styles.conversationsContent}>
            {conversations.length === 0 ? (
              <Text style={styles.text}>No conversations yet</Text>
            ) : (
              conversations.map((conv: any) => (
                <TouchableOpacity
                  key={conv.id}
                  style={styles.conversationItem}
                  onPress={() => {
                    router.push(
                      `/addConversation/${id}?convId=${conv.id}` as any
                    );
                  }}
                >
                  <Text style={styles.text}>{conv.datetime}</Text>
                  <Text style={styles.text}>{conv.title || "No title"}</Text>
                  <Text style={styles.text}>
                    {conv.description || "No description"}
                  </Text>
                  <Text style={styles.text}>{conv.notes || "No notes"}</Text>
                  <Text style={styles.text}>
                    {conv.rating ? `${conv.rating}%` : "No rating"}
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {activeTab === "conversations" && (
        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            router.push(`/addConversation/${id}?convId=new` as any);
          }}
        >
          <Text style={styles.buttonText}>+</Text>
        </TouchableOpacity>
      )}

      {activeTab === "info" && (
        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            router.push(`/addContact/${id}` as any);
          }}
        >
          <Ionicons name="pencil" size={24} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAEDCA",
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#FAEDCA",
    borderBottomWidth: 1,
    borderBottomColor: "#E8D9B0",
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomColor: "#254441",
  },
  tabText: {
    color: "#666",
    fontSize: 16,
    fontWeight: "500",
  },
  activeTabText: {
    color: "#254441",
    fontWeight: "600",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  infoContent: {
    gap: 16,
  },
  conversationsContent: {
    gap: 16,
  },
  conversationItem: {
    padding: 12,
    backgroundColor: "#E8D9B0",
    borderRadius: 8,
    marginBottom: 8,
  },
  text: {
    color: "#333",
    fontSize: 16,
    marginBottom: 8,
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
