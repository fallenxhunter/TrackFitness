import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Modal,
    FlatList,
    TextInput,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWorkout, WorkoutExercise, ExerciseSet } from '../context/WorkoutContext';
import { theme } from '../theme';
import { exercises } from '../data/exercises';

const WorkoutInput = ({ value, onChange, placeholder }: { value: number, onChange: (val: number) => void, placeholder?: string }) => {
    const [text, setText] = useState(value.toString());
    const [isFocused, setIsFocused] = useState(false);

    useEffect(() => {
        if (!isFocused) {
            setText(value === 0 ? '0' : value.toString());
        }
    }, [value, isFocused]);

    const handleFocus = () => {
        setIsFocused(true);
        if (value === 0) {
            setText('');
        }
    };

    const handleBlur = () => {
        setIsFocused(false);
        if (text === '' || text === '.') {
            onChange(0);
            setText('0');
        } else {
            const num = parseFloat(text);
            if (!isNaN(num)) {
                setText(num.toString());
            } else {
                setText('0');
            }
        }
    };

    const handleChange = (val: string) => {
        setText(val);
        const num = parseFloat(val);
        if (!isNaN(num)) {
            onChange(num);
        } else if (val === '') {
            onChange(0);
        }
    };

    return (
        <TextInput
            style={[styles.input, { flex: 2, borderColor: isFocused ? theme.colors.primary : 'transparent', borderWidth: 1 }]}
            keyboardType="numeric"
            value={text}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChangeText={handleChange}
            placeholder={isFocused ? "" : (placeholder || "0")}
        />
    );
};

export default function WorkoutScreen({ navigation }: any) {
    const {
        activeWorkout,
        startWorkout,
        finishWorkout,
        addExerciseToWorkout,
        addSet,
        updateSet,
        removeSet,
        removeExerciseFromWorkout,
        resetExerciseSets
    } = useWorkout();

    const [isExerciseModalVisible, setExerciseModalVisible] = useState(false);
    const [timer, setTimer] = useState<number | null>(null);

    // ... (useEffect for timer remains the same)

    const handleExerciseOptions = (exercise: WorkoutExercise) => {
        Alert.alert(
            exercise.name,
            "Choose an action",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Reset Sets",
                    onPress: () => {
                        Alert.alert("Reset Sets", "Are you sure? This will remove all sets and add one empty set.", [
                            { text: "Cancel", style: "cancel" },
                            { text: "Reset", style: "destructive", onPress: () => resetExerciseSets(exercise.id) }
                        ]);
                    }
                },
                {
                    text: "Remove Exercise",
                    style: "destructive",
                    onPress: () => {
                        Alert.alert("Remove Exercise", "Are you sure you want to remove this exercise?", [
                            { text: "Cancel", style: "cancel" },
                            { text: "Remove", style: "destructive", onPress: () => removeExerciseFromWorkout(exercise.id) }
                        ]);
                    }
                }
            ]
        );
    };

    const handleRemoveSet = (exerciseId: string, setId: string) => {
        Alert.alert("Remove Set", "Are you sure you want to remove this set?", [
            { text: "Cancel", style: "cancel" },
            { text: "Remove", style: "destructive", onPress: () => removeSet(exerciseId, setId) }
        ]);
    };

    // ... (rest of the component)




    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (timer !== null && timer > 0) {
            interval = setInterval(() => {
                setTimer(prev => (prev && prev > 0 ? prev - 1 : 0));
            }, 1000);
        } else if (timer === 0) {
            setTimer(null);
            Alert.alert("Rest Finished!", "Time to get back to work.");
        }
        return () => clearInterval(interval);
    }, [timer]);

    const handleFinishWorkout = async () => {
        Alert.alert(
            "Finish Workout",
            "Are you sure you want to finish this workout?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Finish",
                    onPress: async () => {
                        await finishWorkout();
                        navigation.navigate('History');
                    }
                }
            ]
        );
    };

    const startRest = (seconds: number = 60) => {
        setTimer(seconds);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    if (!activeWorkout) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.emptyState}>
                    <Text style={styles.emptyTitle}>No Active Workout</Text>
                    <Text style={styles.emptySubtitle}>Ready to hit the gym?</Text>
                    <TouchableOpacity style={styles.startButton} onPress={startWorkout}>
                        <Text style={styles.startButtonText}>Start Workout</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Active Workout</Text>
                {timer !== null ? (
                    <TouchableOpacity onPress={() => setTimer(null)} style={styles.timerActive}>
                        <Text style={styles.timerText}>Rest: {formatTime(timer)}</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity onPress={() => startRest(60)} style={styles.timerButton}>
                        <Text style={styles.timerButtonText}>Rest 60s</Text>
                    </TouchableOpacity>
                )}
                <TouchableOpacity onPress={handleFinishWorkout} style={styles.finishButton}>
                    <Text style={styles.finishButtonText}>Finish</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content}>
                {activeWorkout.exercises.map((exercise: WorkoutExercise) => (
                    <View key={exercise.id} style={styles.exerciseCard}>
                        <View style={styles.exerciseHeader}>
                            <Text style={styles.exerciseName}>{exercise.name}</Text>
                            <TouchableOpacity onPress={() => handleExerciseOptions(exercise)}>
                                <Text style={styles.moreIcon}>•••</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.setHeaders}>
                            <Text style={[styles.setHeader, { flex: 1 }]}>Set</Text>
                            <Text style={[styles.setHeader, { flex: 2 }]}>kg</Text>
                            <Text style={[styles.setHeader, { flex: 2 }]}>Reps</Text>
                            <Text style={[styles.setHeader, { flex: 1 }]}>Done</Text>
                        </View>

                        {exercise.sets.map((set: ExerciseSet, index: number) => (
                            <TouchableOpacity
                                key={set.id}
                                style={[styles.setRow, set.completed && styles.setRowCompleted]}
                                onLongPress={() => handleRemoveSet(exercise.id, set.id)}
                                delayLongPress={500}
                                activeOpacity={1}
                            >
                                <Text style={[styles.setNumber, { flex: 1 }]}>{index + 1}</Text>
                                <WorkoutInput
                                    value={set.weight}
                                    onChange={(val) => updateSet(exercise.id, set.id, { weight: val })}
                                />
                                <WorkoutInput
                                    value={set.reps}
                                    onChange={(val) => updateSet(exercise.id, set.id, { reps: val })}
                                />
                                <TouchableOpacity
                                    style={[styles.checkButton, { flex: 1 }, set.completed && styles.checkButtonCompleted]}
                                    onPress={() => updateSet(exercise.id, set.id, { completed: !set.completed })}
                                >
                                    <Text style={styles.checkText}>{set.completed ? '✓' : ''}</Text>
                                </TouchableOpacity>
                            </TouchableOpacity>
                        ))}

                        <TouchableOpacity style={styles.addSetButton} onPress={() => addSet(exercise.id)}>
                            <Text style={styles.addSetText}>+ Add Set</Text>
                        </TouchableOpacity>
                    </View>
                ))}

                <TouchableOpacity
                    style={styles.addExerciseButton}
                    onPress={() => setExerciseModalVisible(true)}
                >
                    <Text style={styles.addExerciseText}>+ Add Exercise</Text>
                </TouchableOpacity>

                <View style={{ height: 100 }} />
            </ScrollView>

            <Modal
                visible={isExerciseModalVisible}
                animationType="slide"
                presentationStyle="pageSheet"
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Select Exercise</Text>
                        <TouchableOpacity onPress={() => setExerciseModalVisible(false)}>
                            <Text style={styles.closeText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        data={exercises}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.exerciseItem}
                                onPress={() => {
                                    addExerciseToWorkout(item.id, item.name);
                                    setExerciseModalVisible(false);
                                }}
                            >
                                <Text style={styles.exerciseItemName}>{item.name}</Text>
                                <Text style={styles.exerciseItemTarget}>{item.target}</Text>
                            </TouchableOpacity>
                        )}
                    />
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.xl,
    },
    emptyTitle: {
        ...theme.typography.h1,
        color: theme.colors.text,
        marginBottom: theme.spacing.s,
    },
    emptySubtitle: {
        ...theme.typography.body,
        color: theme.colors.textSecondary,
        marginBottom: theme.spacing.xl,
    },
    startButton: {
        backgroundColor: theme.colors.primary,
        paddingHorizontal: theme.spacing.xl,
        paddingVertical: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
    },
    startButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 18,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: theme.spacing.m,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.surface,
    },
    headerTitle: {
        ...theme.typography.h2,
    },
    finishButton: {
        backgroundColor: theme.colors.success,
        paddingHorizontal: theme.spacing.m,
        paddingVertical: theme.spacing.s,
        borderRadius: theme.borderRadius.m,
    },
    finishButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    timerButton: {
        backgroundColor: theme.colors.surface,
        paddingHorizontal: theme.spacing.m,
        paddingVertical: theme.spacing.s,
        borderRadius: theme.borderRadius.m,
    },
    timerButtonText: {
        color: theme.colors.text,
    },
    timerActive: {
        backgroundColor: theme.colors.warning,
        paddingHorizontal: theme.spacing.m,
        paddingVertical: theme.spacing.s,
        borderRadius: theme.borderRadius.m,
    },
    timerText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
        padding: theme.spacing.m,
    },
    exerciseCard: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
    },
    exerciseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: theme.spacing.m,
    },
    exerciseName: {
        ...theme.typography.h3,
    },
    moreIcon: {
        fontSize: 20,
        color: theme.colors.textSecondary,
    },
    setHeaders: {
        flexDirection: 'row',
        marginBottom: theme.spacing.s,
    },
    setHeader: {
        ...theme.typography.caption,
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
    setRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.s,
        gap: theme.spacing.s,
    },
    setRowCompleted: {
        opacity: 0.5,
    },
    setNumber: {
        textAlign: 'center',
        fontWeight: 'bold',
        color: theme.colors.textSecondary,
    },
    input: {
        backgroundColor: '#FFFFFF',
        borderRadius: theme.borderRadius.s,
        padding: theme.spacing.s,
        textAlign: 'center',
    },
    checkButton: {
        backgroundColor: '#E5E5EA',
        borderRadius: theme.borderRadius.s,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkButtonCompleted: {
        backgroundColor: theme.colors.success,
    },
    checkText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    addSetButton: {
        alignItems: 'center',
        padding: theme.spacing.s,
        marginTop: theme.spacing.s,
        backgroundColor: '#E5E5EA',
        borderRadius: theme.borderRadius.m,
    },
    addSetText: {
        color: theme.colors.text,
        fontWeight: '600',
    },
    addExerciseButton: {
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
        alignItems: 'center',
        marginBottom: theme.spacing.xl,
    },
    addExerciseText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
    modalContainer: {
        flex: 1,
        backgroundColor: theme.colors.background,
        padding: theme.spacing.m,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.l,
        paddingTop: theme.spacing.m,
    },
    modalTitle: {
        ...theme.typography.h2,
    },
    closeText: {
        color: theme.colors.primary,
        fontSize: 16,
    },
    exerciseItem: {
        padding: theme.spacing.m,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.surface,
    },
    exerciseItemName: {
        ...theme.typography.body,
        fontWeight: '600',
    },
    exerciseItemTarget: {
        ...theme.typography.caption,
        color: theme.colors.textSecondary,
    },
});
