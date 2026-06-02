import React, { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const isWeb = Platform.OS === "web";
const STORAGE_KEY = "students";

const SQLite = !isWeb
  ? (require("expo-sqlite") as typeof import("expo-sqlite"))
  : null;
const db = !isWeb && SQLite ? SQLite.openDatabaseSync("registration.db") : null;

// Student interface define kar rahe hain (TypeScript ke liye)
interface Student {
  id: number;
  name: string;
  email: string;
  age: number;
}

const loadStudentsFromWeb = (): Student[] => {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as Student[]) : [];
};

const saveStudentsToWeb = (students: Student[]) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
};

export default function RegistrationScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [students, setStudents] = useState<Student[]>([]); // Registered students ki list ke liye state

  // App khulte hi table banana aur purana data load karna
  useEffect(() => {
    if (!isWeb && db) {
      db.execSync(`
        CREATE TABLE IF NOT EXISTS students (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          age INTEGER
        );
      `);
    }
    fetchStudents(); // Purana data load karne ke liye function call
  }, []);

  // Database se data nikalne (Fetch) ka function -> UNIQUE FEATURE
  const fetchStudents = () => {
    if (!isWeb && db) {
      try {
        const allRows = db.getAllSync("SELECT * FROM students") as Student[];
        setStudents(allRows); // State ko database ke data se update kar diya
      } catch (error) {
        console.log("Error fetching data:", error);
      }
    } else {
      setStudents(loadStudentsFromWeb());
    }
  };

  // Data insert karne ka function
  const handleRegister = () => {
    if (name === "" || email === "" || age === "") {
      Alert.alert("Error", "All fields are required!");
      return;
    }

    try {
      if (!isWeb && db) {
        db.runSync("INSERT INTO students (name, email, age) VALUES (?, ?, ?)", [
          name,
          email,
          parseInt(age),
        ]);
      } else {
        const nextId =
          students.length > 0
            ? Math.max(...students.map((student) => student.id)) + 1
            : 1;
        const newStudent: Student = {
          id: nextId,
          name,
          email,
          age: parseInt(age),
        };
        const updatedStudents = [...students, newStudent];
        saveStudentsToWeb(updatedStudents);
      }

      Alert.alert("Success", "Student Registered Successfully!");

      // Fields khali karein
      setName("");
      setEmail("");
      setAge("");

      // List ko refresh karein taake naya student foran list mein dikhe
      fetchStudents();
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Failed to save data!");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <Text style={styles.mainTitle}>Student Registration</Text>

        {/* Input Fields */}
        <Text style={styles.label}>Full Name:</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter name"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Email Address:</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter email"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Age:</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter age"
          keyboardType="numeric"
          value={age}
          onChangeText={setAge}
        />

        {/* Submit Button */}
        <TouchableOpacity style={styles.button} onPress={handleRegister}>
          <Text style={styles.buttonText}>Register Student</Text>
        </TouchableOpacity>

        {/* --- UNIQUE FEATURE: REGISTERED STUDENTS LIST --- */}
        <Text style={styles.subTitle}>
          Registered Students ({students.length})
        </Text>

        {students.length === 0 ? (
          <Text style={styles.noDataText}>No students registered yet.</Text>
        ) : (
          students.map((item) => (
            <View key={item.id.toString()} style={styles.studentCard}>
              <Text style={styles.studentName}>
                {item.name} (Age: {item.age})
              </Text>
              <Text style={styles.studentEmail}>{item.email}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: "#f5f5f5",
  },
  container: {
    padding: 20,
    paddingTop: 50,
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 25,
    color: "#333",
  },
  subTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 30,
    marginBottom: 15,
    color: "#007bff",
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    fontWeight: "600",
    color: "#555",
  },
  input: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#28a745",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  noDataText: {
    textAlign: "center",
    color: "#777",
    fontStyle: "italic",
    marginTop: 10,
  },
  studentCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 5,
    borderLeftColor: "#007bff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  studentName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  studentEmail: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
});
