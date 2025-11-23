import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, Modal, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VictoryChart, VictoryLine, VictoryTheme, VictoryAxis, VictoryScatter } from 'victory-native';
import { theme } from '../theme';
import { useWorkout, WorkoutSession } from '../context/WorkoutContext';
import { format, parseISO } from 'date-fns';
import ExerciseHistory from './ExerciseHistory';

export default function ExerciseAnalytics() {
    const { history, allExercises } = useWorkout();
    const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [metric, setMetric] = useState<'maxWeight' | 'volume'>('maxWeight');

    const selectedExercise = allExercises.find(e => e.id === selectedExerciseId);

    // Get unique exercises from history
    const availableExercises = useMemo(() => {
        const exerciseIds = new Set<string>();
        history.forEach(workout => {
            workout.exercises.forEach(ex => exerciseIds.add(ex.exerciseId));
        });
        return allExercises.filter(ex => exerciseIds.has(ex.id));
    }, [history, allExercises]);

    // Calculate data for the selected exercise
    const chartData = useMemo(() => {
        if (!selectedExerciseId) return [];

        const data: { x: Date, y: number }[] = [];

        // Sort history by date ascending
        const sortedHistory = [...history].sort((a, b) =>
            new Date(a.date).getTime() - new Date(b.date).getTime()
        );

        sortedHistory.forEach(workout => {
            const exerciseData = workout.exercises.find(ex => ex.exerciseId === selectedExerciseId);
            if (exerciseData) {
                let value = 0;
                if (metric === 'maxWeight') {
                    value = Math.max(...exerciseData.sets.map(s => s.weight));
                } else {
                    value = exerciseData.sets.reduce((acc, s) => acc + (s.weight * s.reps), 0);
                }

                if (value > 0) {
                    data.push({
                        x: parseISO(workout.date),
                        y: value
                    });
                }
            }
        });

        return data;
    }, [selectedExerciseId, history, metric]);

    if (availableExercises.length === 0) {
        return (
            <View style={styles.container}>
                <Text style={styles.emptyText}>Complete a workout to see analytics!</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Exercise Progress</Text>
                <TouchableOpacity
                    style={styles.selector}
                    onPress={() => setIsModalVisible(true)}
                >
                    <Text style={styles.selectorText}>
                        {selectedExercise ? selectedExercise.name : 'Select Exercise'} ▼
                    </Text>
                </TouchableOpacity>
            </View>

            {selectedExerciseId && (
                <View style={styles.metricToggle}>
                    <TouchableOpacity
                        style={[styles.metricButton, metric === 'maxWeight' && styles.metricButtonActive]}
                        onPress={() => setMetric('maxWeight')}
                    >
                        <Text style={[styles.metricText, metric === 'maxWeight' && styles.metricTextActive]}>Max Weight</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.metricButton, metric === 'volume' && styles.metricButtonActive]}
                        onPress={() => setMetric('volume')}
                    >
                        <Text style={[styles.metricText, metric === 'volume' && styles.metricTextActive]}>Volume</Text>
                    </TouchableOpacity>
                </View>
            )}



            {selectedExerciseId && chartData.length > 0 ? (
                <View>
                    <View style={styles.chartContainer}>
                        <VictoryChart
                            width={Dimensions.get('window').width - 64}
                            height={250}
                            theme={VictoryTheme.material}
                            domainPadding={{ x: 20, y: 20 }}
                            scale={{ x: "time" }}
                        >
                            <VictoryAxis
                                tickFormat={(t) => format(t, 'dd/MM')}
                                style={{
                                    tickLabels: { fontSize: 10, padding: 5 }
                                }}
                            />
                            <VictoryAxis
                                dependentAxis
                                style={{
                                    tickLabels: { fontSize: 10, padding: 5 }
                                }}
                            />
                            <VictoryLine
                                data={chartData}
                                style={{
                                    data: { stroke: theme.colors.primary, strokeWidth: 3 }
                                }}
                                animate={{
                                    duration: 1000,
                                    onLoad: { duration: 500 }
                                }}
                            />
                            <VictoryScatter
                                data={chartData}
                                size={4}
                                style={{ data: { fill: theme.colors.primary } }}
                            />
                        </VictoryChart>
                    </View>
                    <ExerciseHistory exerciseId={selectedExerciseId} />
                </View>
            ) : (
                <View style={styles.placeholder}>
                    <Text style={styles.placeholderText}>
                        {selectedExerciseId ? 'No data available for this exercise' : 'Select an exercise to view progress'}
                    </Text>
                </View>
            )}

            <Modal visible={isModalVisible} animationType="slide" presentationStyle="pageSheet">
                <SafeAreaView style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Select Exercise</Text>
                        <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                            <Text style={styles.closeText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        data={availableExercises}
                        keyExtractor={item => item.id}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.exerciseItem}
                                onPress={() => {
                                    setSelectedExerciseId(item.id);
                                    setIsModalVisible(false);
                                }}
                            >
                                <Text style={styles.exerciseName}>{item.name}</Text>
                                <Text style={styles.exerciseTarget}>{item.target}</Text>
                            </TouchableOpacity>
                        )}
                    />
                </SafeAreaView>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.l,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.m,
    },
    title: {
        ...theme.typography.h3,
    },
    selector: {
        padding: theme.spacing.s,
        backgroundColor: theme.colors.background,
        borderRadius: theme.borderRadius.m,
    },
    selectorText: {
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
    metricToggle: {
        flexDirection: 'row',
        backgroundColor: theme.colors.background,
        borderRadius: theme.borderRadius.m,
        padding: 2,
        marginBottom: theme.spacing.m,
    },
    metricButton: {
        flex: 1,
        paddingVertical: theme.spacing.s,
        alignItems: 'center',
        borderRadius: theme.borderRadius.s,
    },
    metricButtonActive: {
        backgroundColor: theme.colors.surface,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1,
        elevation: 2,
    },
    metricText: {
        color: theme.colors.textSecondary,
        fontSize: 12,
        fontWeight: '600',
    },
    metricTextActive: {
        color: theme.colors.primary,
    },
    chartContainer: {
        alignItems: 'center',
    },
    placeholder: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
    emptyText: {
        color: theme.colors.textSecondary,
        textAlign: 'center',
        fontStyle: 'italic',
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
    exerciseItem: {
        padding: theme.spacing.m,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.surface,
    },
    exerciseName: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
    },
    exerciseTarget: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
});
