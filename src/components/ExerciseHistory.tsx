import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { theme } from '../theme';
import { useWorkout } from '../context/WorkoutContext';
import { format, parseISO } from 'date-fns';

export default function ExerciseHistory({ exerciseId }: { exerciseId: string }) {
    const { history } = useWorkout();

    const exerciseHistory = history
        .filter(workout => workout.exercises.some(ex => ex.exerciseId === exerciseId))
        .map(workout => {
            const exerciseData = workout.exercises.find(ex => ex.exerciseId === exerciseId);
            return {
                date: workout.date,
                sets: exerciseData?.sets || []
            };
        })
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (exerciseHistory.length === 0) {
        return (
            <View style={styles.container}>
                <Text style={styles.emptyText}>No history for this exercise yet.</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>History</Text>
            {exerciseHistory.map((session, index) => (
                <View key={index} style={styles.sessionCard}>
                    <Text style={styles.date}>{format(parseISO(session.date), 'MMM d, yyyy')}</Text>
                    <View style={styles.setsContainer}>
                        {session.sets.map((set, setIndex) => (
                            <View key={setIndex} style={styles.setRow}>
                                <Text style={styles.setNumber}>{setIndex + 1}</Text>
                                <Text style={styles.setData}>{set.weight}kg x {set.reps}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: theme.spacing.m,
    },
    title: {
        ...theme.typography.h3,
        marginBottom: theme.spacing.s,
    },
    emptyText: {
        color: theme.colors.textSecondary,
        fontStyle: 'italic',
    },
    sessionCard: {
        backgroundColor: theme.colors.background,
        padding: theme.spacing.s,
        borderRadius: theme.borderRadius.m,
        marginBottom: theme.spacing.s,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    date: {
        ...theme.typography.body,
        fontWeight: 'bold',
        marginBottom: theme.spacing.xs,
        color: theme.colors.primary,
    },
    setsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: theme.spacing.s,
    },
    setRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.surface,
        paddingHorizontal: theme.spacing.s,
        paddingVertical: 4,
        borderRadius: theme.borderRadius.s,
    },
    setNumber: {
        fontSize: 10,
        color: theme.colors.textSecondary,
        marginRight: 4,
    },
    setData: {
        fontSize: 12,
        fontWeight: '600',
    },
});
