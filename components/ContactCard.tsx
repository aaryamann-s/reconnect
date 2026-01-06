import { ImageBackground, StyleSheet, Text, View } from "react-native";

interface ContactCardProps {
  label: string;
  relation: string;
  interval_num: number;
  interval_label: string;
  last_contacted: string;
  index: number;
}

export default function ContactCard({
  label,
  relation,
  interval_num,
  interval_label,
  last_contacted,
  index,
}: ContactCardProps) {
  // Random image URL for placeholder - using seed for consistent images
  const imageUrl = `https://i.imgur.com/ZdR4zQo.jpeg`;

  // Calculate next contact date and days until/overdue
  const calculateNextContact = () => {
    if (last_contacted === "Never") {
      return "due now";
    }

    try {
      // Parse the last_contacted datetime string (format: "YYYY-MM-DD HH:MM:SS")
      const [datePart, timePart] = last_contacted.split(" ");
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
      switch (interval_label) {
        case "DAY":
          nextContactDate.setDate(nextContactDate.getDate() + interval_num);
          break;
        case "WEEK":
          nextContactDate.setDate(nextContactDate.getDate() + interval_num * 7);
          break;
        case "MONTH":
          nextContactDate.setMonth(nextContactDate.getMonth() + interval_num);
          break;
        case "YEAR":
          nextContactDate.setFullYear(
            nextContactDate.getFullYear() + interval_num
          );
          break;
      }

      // Calculate difference in days
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const nextDate = new Date(nextContactDate);
      nextDate.setHours(0, 0, 0, 0);

      const diffTime = nextDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 0) {
        return `overdue ${Math.abs(diffDays)} days`;
      } else if (diffDays === 0) {
        return "due today";
      } else {
        return `in ${diffDays} days`;
      }
    } catch (e) {
      console.error("Error calculating next contact:", e);
      return "due now";
    }
  };

  const nextContactText = calculateNextContact();

  return (
    <View style={styles.card}>
      <ImageBackground
        source={{ uri: imageUrl }}
        style={{ flex: 1, width: "100%", height: "100%" }}
      >
        {/* Gradient overlay */}
        <View style={styles.gradientOverlay} />
      </ImageBackground>

      {/* Badge at top left */}
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{nextContactText}</Text>
      </View>

      {/* Text content at bottom */}
      <View style={styles.textContainer}>
        <Text style={styles.name}>{label}</Text>
        <Text style={styles.relation}>{relation}</Text>
        <Text style={styles.lastContacted}>
          Last contacted: {last_contacted}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    height: 240,
    width: 180,
    overflow: "hidden",
    backgroundColor: "#ccc",
    marginHorizontal: 8,
  },
  imageBackground: {
    height: 20,
    width: 20,
    flex: 1,
  },
  gradientOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "40%",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    zIndex: 1,
  },
  badge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 2,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  textContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
    zIndex: 2,
  },
  name: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  relation: {
    color: "#fff",
    fontSize: 14,
    marginBottom: 4,
    opacity: 0.95,
  },
  lastContacted: {
    color: "#fff",
    fontSize: 12,
    opacity: 0.9,
  },
});
