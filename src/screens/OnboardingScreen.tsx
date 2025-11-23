import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUser } from '../context/UserContext';
import { theme } from '../theme';

export default function OnboardingScreen({ navigation }: any) {
    const { updateUser } = useUser();
    const [name, setName] = useState('');
    const [age, setAge] = useState('');
    const [height, setHeight] = useState('');
    const [weight, setWeight] = useState('');
    const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
    const [goal, setGoal] = useState<'Muscle Gain' | 'Fat Loss' | 'Maintenance'>('Muscle Gain');

    const handleSave = async () => {
        if (!name || !age || !height || !weight) return;

        await updateUser({
            name,
            age: parseInt(age) || 0,
            height: parseFloat(height) || 0,
            weight: parseFloat(weight) || 0,
            gender,
            goal,
            weeklyGoalDays: 3,
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={0}
            >
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    <Text style={styles.title}>Welcome to TrackFitness</Text>
                    <Text style={styles.subtitle}>Let's get to know you</Text>

                    <View style={styles.form}>
                        <Text style={styles.label}>Name</Text>
                        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your Name" />

                        <Text style={styles.label}>Age</Text>
                        <TextInput style={styles.input} value={age} onChangeText={setAge} keyboardType="numeric" placeholder="25" />

                        <Text style={styles.label}>Height (cm)</Text>
                        <TextInput style={styles.input} value={height} onChangeText={setHeight} keyboardType="numeric" placeholder="175" />

                        <Text style={styles.label}>Weight (kg)</Text>
                        <TextInput style={styles.input} value={weight} onChangeText={setWeight} keyboardType="numeric" placeholder="70" />

                        <Text style={styles.label}>Gender</Text>
                        <View style={styles.row}>
                            {['Male', 'Female', 'Other'].map((g) => (
                                <TouchableOpacity
                                    key={g}
                                    style={[styles.option, gender === g && styles.optionSelected]}
                                    onPress={() => setGender(g as any)}
                                >
                                    <Text style={[styles.optionText, gender === g && styles.optionTextSelected]}>{g}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={styles.label}>Goal</Text>
                        <View style={styles.row}>
                            {['Muscle Gain', 'Fat Loss', 'Maintenance'].map((g) => (
                                <TouchableOpacity
                                    key={g}
                                    style={[styles.option, goal === g && styles.optionSelected]}
                                    onPress={() => setGoal(g as any)}
                                >
                                    <Text style={[styles.optionText, goal === g && styles.optionTextSelected]}>{g}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TouchableOpacity style={styles.button} onPress={handleSave}>
                            <Text style={styles.buttonText}>Get Started</Text>
                        </TouchableOpacity>
                    </View>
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
        padding: theme.spacing.l,
    },
    title: {
        ...theme.typography.h1,
        color: theme.colors.primary,
        marginBottom: theme.spacing.s,
    },
    subtitle: {
        ...theme.typography.body,
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.xl,
    },
    form: {
        gap: theme.spacing.m,
    },
    label: {
        ...theme.typography.h3,
        marginBottom: theme.spacing.xs,
    },
    input: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        fontSize: 16,
    },
    row: {
        flexDirection: 'row',
        gap: theme.spacing.s,
        flexWrap: 'wrap',
    },
    option: {
        paddingVertical: theme.spacing.s,
        paddingHorizontal: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    optionSelected: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
    },
    optionText: {
        color: theme.colors.text,
    },
    optionTextSelected: {
        color: '#FFFFFF',
    },
    button: {
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        alignItems: 'center',
        marginTop: theme.spacing.l,
    },
    buttonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 18,
    },
});
