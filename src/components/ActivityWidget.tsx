import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../theme';
import { useWorkout } from '../context/WorkoutContext';
import { format, subDays, isSameDay, parseISO } from 'date-fns';

export default function ActivityWidget() {
    const { history } = useWorkout();
    const today = new Date();
    const last7Days = Array.from({ length: 7 }, (_, i) => subDays(today, 6 - i));

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Activity</Text>
            <View style={styles.daysContainer}>
                {last7Days.map((date, index) => {
                    const hasWorkout = history.some(w => isSameDay(parseISO(w.date), date));
                    const isToday = isSameDay(date, today);

                    return (
                        <View key={index} style={styles.dayColumn}>
                            <View style={[
                                styles.indicator,
                                hasWorkout && styles.activeIndicator,
                                isToday && !hasWorkout && styles.todayIndicator
                            ]} />
                            <Text style={[styles.dayText, isToday && styles.todayText]}>
                                {format(date, 'EEEEE')}
                            </Text>
                        </View>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
        marginBottom: theme.spacing.l,
    },
    title: {
        ...theme.typography.h2,
        marginBottom: theme.spacing.m,
    },
    daysContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dayColumn: {
        alignItems: 'center',
        gap: 8,
    },
    indicator: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    activeIndicator: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
    },
    todayIndicator: {
        borderColor: theme.colors.primary,
        borderWidth: 2,
    },
    dayText: {
        ...theme.typography.caption,
        color: theme.colors.textSecondary,
        textTransform: 'uppercase',
    },
    todayText: {
        color: theme.colors.primary,
        fontWeight: 'bold',
    },
});
