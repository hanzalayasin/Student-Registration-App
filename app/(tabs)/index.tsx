import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('registration.db');

export default function RegistrationScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [course, setCourse] = useState('');
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        age INTEGER,
        course TEXT
      );
    `);
    updateCounter();
  }, []);

  const updateCounter = () => {
    try {
      const result = db.getAllSync('SELECT COUNT(*) as total FROM students') as { total: number }[];
      setTotalCount(result[0]?.total || 0);
    } catch (error) {
      console.log(error);
    }
  };

  const handleRegister = () => {
    // Advanced Validations
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name.trim() || !email.trim() || !age.trim() || !course.trim()) {
      Alert.alert('Validation Error', 'Please fill all the fields.');
      return;
    }
    if (!emailRegex.test(email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    if (isNaN(Number(age)) || Number(age) <= 0) {
      Alert.alert('Invalid Age', 'Please enter a valid numeric age.');
      return;
    }

    try {
      db.runSync(
        'INSERT INTO students (name, email, age, course) VALUES (?, ?, ?, ?)',
        [name.trim(), email.trim().toLowerCase(), parseInt(age), course.trim()]
      );

      Alert.alert('Success 🎉', `${name} has been registered successfully!`);
      setName('');
      setEmail('');
      setAge('');
      setCourse('');
      updateCounter();
    } catch (error) {
      Alert.alert('Database Error', 'Email already exists or database failed.');
      console.log(error);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.headerDashboard}>
          <Text style={styles.dashboardTitle}>Registration Portal</Text>
          <View style={styles.counterBadge}>
            <Text style={styles.counterText}>Total Students: {totalCount}</Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput style={styles.advancedInput} placeholder="e.g. Muhammad Hanzala" value={name} onChangeText={setName} placeholderTextColor="#aaa" />

          <Text style={styles.inputLabel}>Email Address</Text>
          <TextInput style={styles.advancedInput} placeholder="hanzala@example.com" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} placeholderTextColor="#aaa" />

          <Text style={styles.inputLabel}>Age</Text>
          <TextInput style={styles.advancedInput} placeholder="e.g. 21" keyboardType="numeric" value={age} onChangeText={setAge} placeholderTextColor="#aaa" />

          <Text style={styles.inputLabel}>Enrolled Course</Text>
          <TextInput style={styles.advancedInput} placeholder="e.g. Computer Science" value={course} onChangeText={setCourse} placeholderTextColor="#aaa" />

          <TouchableOpacity style={styles.primaryButton} onPress={handleRegister}>
            <Text style={styles.buttonText}>Submit Registration</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1, backgroundColor: '#f8f9fa', padding: 20, paddingTop: 40 },
  headerDashboard: { backgroundColor: '#4f46e5', padding: 20, borderRadius: 15, marginBottom: 25, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 5 },
  dashboardTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
  counterBadge: { backgroundColor: 'rgba(255, 255, 255, 0.2)', paddingVertical: 6, paddingHorizontal: 15, borderRadius: 20 },
  counterText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  formCard: { backgroundColor: '#fff', borderRadius: 15, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 3 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  advancedInput: { backgroundColor: '#f3f4f6', padding: 14, borderRadius: 10, fontSize: 16, color: '#1f2937', marginBottom: 18, borderWidth: 1, borderColor: '#e5e7eb' },
  primaryButton: { backgroundColor: '#10b981', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 10, shadowColor: '#10b981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});