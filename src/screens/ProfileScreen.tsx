import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUser } from '../context/UserContext';
import { useWorkout } from '../context/WorkoutContext';
import { theme } from '../theme';
import ExerciseAnalytics from '../components/ExerciseAnalytics';

export default function ProfileScreen() {
    const { user, clearUser } = useUser();
    const { addCustomExercise } = useWorkout();
    const [newExerciseName, setNewExerciseName] = useState('');
    const [newExerciseTarget, setNewExerciseTarget] = useState('');
    const [isAddingExercise, setIsAddingExercise] = useState(false);

    const handleLogout = async () => {
        Alert.alert("Reset App", "Are you sure you want to clear all data?", [
            { text: "Cancel", style: "cancel" },
            { text: "Reset", style: "destructive", onPress: clearUser }
        ]);
    };

    const handleAddExercise = async () => {
        if (!newExerciseName || !newExerciseTarget) {
            Alert.alert('Error', 'Please fill in both fields');
            return;
        }
        await addCustomExercise(newExerciseName, newExerciseTarget);
        setNewExerciseName('');
        setNewExerciseTarget('');
        setIsAddingExercise(false);
        Alert.alert('Success', 'Exercise added!');
    };

    if (!user) return null;

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    <Text style={styles.title}>Profile</Text>



                    <View style={styles.card}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>{user.name[0]}</Text>
                        </View>
                        <Text style={styles.name}>{user.name}</Text>
                        <Text style={styles.detail}>{user.age} years • {user.gender}</Text>
                        <Text style={styles.detail}>{user.height}cm • {user.weight}kg</Text>
                        <Text style={styles.goal}>{user.goal}</Text>
                    </View>

                    <ExerciseAnalytics />

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Custom Exercises</Text>
                        {isAddingExercise ? (
                            <View style={styles.form}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Exercise Name"
                                    value={newExerciseName}
                                    onChangeText={setNewExerciseName}
                                />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Target Muscle (e.g. Chest)"
                                    value={newExerciseTarget}
                                    onChangeText={setNewExerciseTarget}
                                />
                                <View style={styles.formButtons}>
                                    <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={() => setIsAddingExercise(false)}>
                                        <Text style={styles.buttonText}>Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.button} onPress={handleAddExercise}>
                                        <Text style={styles.buttonText}>Save</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ) : (
                            <TouchableOpacity style={styles.addButton} onPress={() => setIsAddingExercise(true)}>
                                <Text style={styles.addButtonText}>+ Add New Exercise</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                        <Text style={styles.logoutText}>Reset App Data</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    content: {
        padding: theme.spacing.m,
    },
    title: {
        ...theme.typography.h1,
        marginBottom: theme.spacing.l,
    },
    card: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.l,
        borderRadius: theme.borderRadius.l,
        alignItems: 'center',
        marginBottom: theme.spacing.l,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: theme.colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: theme.spacing.m,
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: 'bold',
    },
    name: {
        ...theme.typography.h2,
        marginBottom: theme.spacing.xs,
    },
    detail: {
        ...theme.typography.body,
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.xs,
    },
    goal: {
        ...theme.typography.h3,
        color: theme.colors.primary,
        marginTop: theme.spacing.s,
    },
    section: {
        marginBottom: theme.spacing.l,
    },
    sectionTitle: {
        ...theme.typography.h2,
        marginBottom: theme.spacing.m,
    },
    form: {
        gap: theme.spacing.s,
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
    },
    input: {
        backgroundColor: theme.colors.background,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    formButtons: {
        flexDirection: 'row',
        gap: theme.spacing.m,
        marginTop: theme.spacing.s,
    },
    button: {
        flex: 1,
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: theme.colors.textSecondary,
    },
    buttonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    addButton: {
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        borderWidth: 1,
        borderColor: theme.colors.primary,
        alignItems: 'center',
        borderStyle: 'dashed',
    },
    addButtonText: {
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
    logoutButton: {
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        borderWidth: 1,
        borderColor: theme.colors.error,
        alignItems: 'center',
        marginTop: 'auto',
        marginBottom: theme.spacing.xl,
    },
    logoutText: {
        color: theme.colors.error,
        fontWeight: 'bold',
    },
});
