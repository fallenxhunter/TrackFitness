import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, SectionList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUser } from '../context/UserContext';
import { useWorkout } from '../context/WorkoutContext';
import { theme } from '../theme';
import { Ionicons } from '@expo/vector-icons';
import ActivityWidget from '../components/ActivityWidget';

export default function HomeScreen({ navigation }: any) {
    const { user } = useUser();
    const { startWorkout, startWorkoutFromPlan, workoutPlans, createWorkoutPlan, updateWorkoutPlan, deleteWorkoutPlan, allExercises } = useWorkout();
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [newPlanName, setNewPlanName] = useState('');
    const [selectedExercises, setSelectedExercises] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [editingPlanId, setEditingPlanId] = useState<string | null>(null);

    const handleStartWorkout = () => {
        startWorkout();
        navigation.navigate('Workout');
    };

    const handleStartPlan = (planId: string) => {
        startWorkoutFromPlan(planId);
        navigation.navigate('Workout');
    };

    const handleCreatePlan = async () => {
        if (!newPlanName || selectedExercises.length === 0) return;

        if (editingPlanId) {
            await updateWorkoutPlan(editingPlanId, newPlanName, selectedExercises);
        } else {
            await createWorkoutPlan(newPlanName, selectedExercises);
        }

        setNewPlanName('');
        setSelectedExercises([]);
        setSearchQuery('');
        setEditingPlanId(null);
        setIsModalVisible(false);
    };

    const handleEditPlan = (plan: any) => {
        setNewPlanName(plan.name);
        setSelectedExercises(plan.exerciseIds);
        setEditingPlanId(plan.id);
        setIsModalVisible(true);
    };

    const handleCloseModal = () => {
        setIsModalVisible(false);
        setNewPlanName('');
        setSelectedExercises([]);
        setSearchQuery('');
        setEditingPlanId(null);
    };

    const toggleExerciseSelection = (id: string) => {
        if (selectedExercises.includes(id)) {
            setSelectedExercises(selectedExercises.filter(exId => exId !== id));
        } else {
            setSelectedExercises([...selectedExercises, id]);
        }
    };

    // Group exercises by target muscle and filter by search query
    const getGroupedExercises = () => {
        const filtered = allExercises.filter(ex =>
            ex.name.toLowerCase().includes(searchQuery.toLowerCase())
        );

        const grouped: { [key: string]: typeof allExercises } = {};
        filtered.forEach(ex => {
            if (!grouped[ex.target]) {
                grouped[ex.target] = [];
            }
            grouped[ex.target].push(ex);
        });

        // Define muscle group order
        const order = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core'];
        return order
            .filter(target => grouped[target] && grouped[target].length > 0)
            .map(target => ({
                title: target,
                data: grouped[target]
            }));
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>Hello, {user?.name}</Text>
                        <Text style={styles.subtitle}>Ready to workout?</Text>
                    </View>
                    <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('Profile')}>
                        <Text style={styles.profileButtonText}>{user?.name[0]}</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <ActivityWidget />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Quick Start</Text>
                    <TouchableOpacity style={styles.startButton} onPress={handleStartWorkout}>
                        <Text style={styles.startButtonText}>Start Empty Workout</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>My Plans</Text>
                        <TouchableOpacity onPress={() => { setEditingPlanId(null); setIsModalVisible(true); }}>
                            <Text style={styles.createLink}>+ Create Plan</Text>
                        </TouchableOpacity>
                    </View>

                    {workoutPlans.length === 0 ? (
                        <Text style={styles.emptyText}>No plans yet. Create one to get started!</Text>
                    ) : (
                        workoutPlans.map(plan => (
                            <View key={plan.id} style={styles.planCard}>
                                <View style={styles.planInfo}>
                                    <Text style={styles.planName}>{plan.name}</Text>
                                    <Text style={styles.planDetails}>{plan.exerciseIds.length} Exercises</Text>
                                </View>
                                <View style={styles.planActions}>
                                    <TouchableOpacity onPress={() => handleEditPlan(plan)} style={styles.editButton}>
                                        <Ionicons name="pencil" size={20} color={theme.colors.primary} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={() => deleteWorkoutPlan(plan.id)} style={styles.deleteButton}>
                                        <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.playButton} onPress={() => handleStartPlan(plan.id)}>
                                        <Ionicons name="play" size={20} color="#FFF" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))
                    )}
                </View>
            </ScrollView>

            <Modal visible={isModalVisible} animationType="slide" presentationStyle="pageSheet">
                <SafeAreaView style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>{editingPlanId ? 'Edit Plan' : 'Create New Plan'}</Text>
                        <TouchableOpacity onPress={handleCloseModal}>
                            <Text style={styles.closeText}>Close</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.modalContent}>
                        <Text style={styles.label}>Plan Name</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. Leg Day"
                            value={newPlanName}
                            onChangeText={setNewPlanName}
                        />

                        <Text style={styles.label}>Select Exercises</Text>
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search exercises..."
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />

                        <SectionList
                            sections={getGroupedExercises()}
                            keyExtractor={item => item.id}
                            style={styles.list}
                            renderSectionHeader={({ section: { title } }) => (
                                <View style={styles.sectionHeaderContainer}>
                                    <Text style={styles.sectionHeaderText}>{title}</Text>
                                </View>
                            )}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[styles.exerciseItem, selectedExercises.includes(item.id) && styles.exerciseItemSelected]}
                                    onPress={() => toggleExerciseSelection(item.id)}
                                >
                                    <Text style={[styles.exerciseName, selectedExercises.includes(item.id) && styles.exerciseNameSelected]}>
                                        {item.name}
                                    </Text>
                                    <Text style={[styles.exerciseTarget, selectedExercises.includes(item.id) && styles.exerciseNameSelected]}>
                                        {item.target}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        />

                        <TouchableOpacity
                            style={[styles.createButton, (!newPlanName || selectedExercises.length === 0) && styles.disabledButton]}
                            onPress={handleCreatePlan}
                            disabled={!newPlanName || selectedExercises.length === 0}
                        >
                            <Text style={styles.createButtonText}>{editingPlanId ? 'Update Plan' : 'Save Plan'}</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </Modal>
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    greeting: {
        ...theme.typography.h1,
        color: theme.colors.primary,
    },
    subtitle: {
        ...theme.typography.body,
        color: theme.colors.textSecondary,
    },
    profileButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    profileButtonText: {
        ...theme.typography.h3,
        color: theme.colors.primary,
    },
    section: {
        marginBottom: theme.spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.m,
    },
    sectionTitle: {
        ...theme.typography.h2,
        marginBottom: theme.spacing.m,
    },
    createLink: {
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
    startButton: {
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.l,
        borderRadius: theme.borderRadius.l,
        alignItems: 'center',
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    startButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    emptyText: {
        color: theme.colors.textSecondary,
        fontStyle: 'italic',
    },
    planCard: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        marginBottom: theme.spacing.s,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    planInfo: {
        flex: 1,
    },
    planName: {
        ...theme.typography.h3,
        marginBottom: 4,
    },
    planDetails: {
        ...theme.typography.caption,
        color: theme.colors.textSecondary,
    },
    planActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.m,
    },
    editButton: {
        padding: theme.spacing.s,
    },
    deleteButton: {
        padding: theme.spacing.s,
    },
    playButton: {
        backgroundColor: theme.colors.primary,
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalContainer: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: theme.spacing.m,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
    },
    modalTitle: {
        ...theme.typography.h2,
    },
    closeText: {
        color: theme.colors.primary,
        fontSize: 16,
    },
    modalContent: {
        flex: 1,
        padding: theme.spacing.m,
    },
    label: {
        ...theme.typography.h3,
        marginBottom: theme.spacing.s,
        marginTop: theme.spacing.m,
    },
    input: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        fontSize: 16,
    },
    searchInput: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        fontSize: 16,
        marginBottom: theme.spacing.s,
    },
    list: {
        flex: 1,
        marginTop: theme.spacing.s,
    },
    sectionHeaderContainer: {
        backgroundColor: theme.colors.background,
        paddingVertical: theme.spacing.s,
        paddingHorizontal: theme.spacing.m,
    },
    sectionHeaderText: {
        ...theme.typography.h3,
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
    exerciseItem: {
        padding: theme.spacing.m,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.m,
        marginBottom: theme.spacing.s,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    exerciseItemSelected: {
        borderColor: theme.colors.primary,
        backgroundColor: theme.colors.primary + '10', // 10% opacity
    },
    exerciseName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    exerciseNameSelected: {
        color: theme.colors.primary,
    },
    exerciseTarget: {
        fontSize: 12,
        color: theme.colors.textSecondary,
    },
    createButton: {
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        alignItems: 'center',
        marginTop: theme.spacing.m,
    },
    disabledButton: {
        opacity: 0.5,
    },
    createButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
