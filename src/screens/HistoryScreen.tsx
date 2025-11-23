import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWorkout, WorkoutSession } from '../context/WorkoutContext';
import { theme } from '../theme';
import { format } from 'date-fns';

export default function HistoryScreen() {
    const { history } = useWorkout();

    const renderItem = ({ item }: { item: WorkoutSession }) => {
        const totalSets = item.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
        const totalVolume = item.exercises.reduce((acc, ex) =>
            acc + ex.sets.reduce((sAcc, s) => sAcc + (s.weight * s.reps), 0)
            , 0);

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.date}>{format(new Date(item.date), 'MMM dd, yyyy - HH:mm')}</Text>
                    <Text style={styles.duration}>{Math.floor(item.durationSeconds / 60)} min</Text>
                </View>
                <View style={styles.stats}>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{item.exercises.length}</Text>
                        <Text style={styles.statLabel}>Exercises</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{totalSets}</Text>
                        <Text style={styles.statLabel}>Sets</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{totalVolume} kg</Text>
                        <Text style={styles.statLabel}>Volume</Text>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Workout History</Text>
            {history.length === 0 ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyText}>No workouts yet.</Text>
                </View>
            ) : (
                <FlatList
                    data={history}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
        padding: theme.spacing.m,
    },
    title: {
        ...theme.typography.h1,
        marginBottom: theme.spacing.l,
    },
    list: {
        gap: theme.spacing.m,
    },
    card: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: theme.spacing.m,
    },
    date: {
        ...theme.typography.h3,
    },
    duration: {
        ...theme.typography.body,
        color: theme.colors.textSecondary,
    },
    stats: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    statItem: {
        alignItems: 'center',
    },
    statValue: {
        ...theme.typography.h2,
        color: theme.colors.primary,
    },
    statLabel: {
        ...theme.typography.caption,
        color: theme.colors.textSecondary,
    },
    empty: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        ...theme.typography.body,
        color: theme.colors.textSecondary,
    }
});
