import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VictoryChart, VictoryLine, VictoryTheme, VictoryAxis, VictoryScatter } from 'victory-native';
import { useWorkout } from '../context/WorkoutContext';
import { theme } from '../theme';
import { format, subDays, isSameDay } from 'date-fns';

export default function AnalyticsScreen() {
    const { history } = useWorkout();

    // Prepare data for the last 30 days
    const getLast30DaysVolume = () => {
        const data = [];
        const today = new Date();

        for (let i = 29; i >= 0; i--) {
            const date = subDays(today, i);
            const workoutsOnDate = history.filter(w => isSameDay(new Date(w.date), date));

            const totalVolume = workoutsOnDate.reduce((acc, w) =>
                acc + w.exercises.reduce((eAcc, e) =>
                    eAcc + e.sets.reduce((sAcc, s) => sAcc + (s.weight * s.reps), 0)
                    , 0)
                , 0);

            data.push({ x: format(date, 'dd/MM'), y: totalVolume });
        }
        return data;
    };

    const data = getLast30DaysVolume();
    const totalWorkouts = history.length;
    const totalVolumeAllTime = history.reduce((acc, w) =>
        acc + w.exercises.reduce((eAcc, e) =>
            eAcc + e.sets.reduce((sAcc, s) => sAcc + (s.weight * s.reps), 0)
            , 0)
        , 0);

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView>
                <Text style={styles.title}>Progress</Text>

                <View style={styles.chartCard}>
                    <Text style={styles.chartTitle}>Volume (Last 30 Days)</Text>
                    <VictoryChart
                        width={Dimensions.get('window').width - 64}
                        theme={VictoryTheme.material}
                        domainPadding={{ x: 20 }}
                    >
                        <VictoryAxis
                            tickCount={5}
                            style={{
                                tickLabels: { fontSize: 10, padding: 5 }
                            }}
                        />
                        <VictoryAxis
                            dependentAxis
                            tickFormat={(t) => `${t / 1000}k`}
                            style={{
                                tickLabels: { fontSize: 10, padding: 5 }
                            }}
                        />
                        <VictoryLine
                            data={data}
                            style={{
                                data: { stroke: theme.colors.primary, strokeWidth: 3 }
                            }}
                            animate={{
                                duration: 2000,
                                onLoad: { duration: 1000 }
                            }}
                        />
                        <VictoryScatter
                            data={data}
                            size={4}
                            style={{ data: { fill: theme.colors.primary } }}
                        />
                    </VictoryChart>
                </View>

                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>{totalWorkouts}</Text>
                        <Text style={styles.statLabel}>Total Workouts</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>{(totalVolumeAllTime / 1000).toFixed(1)}k</Text>
                        <Text style={styles.statLabel}>Total Volume (kg)</Text>
                    </View>
                </View>
            </ScrollView>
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
    chartCard: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
        marginBottom: theme.spacing.l,
        alignItems: 'center',
    },
    chartTitle: {
        ...theme.typography.h3,
        marginBottom: theme.spacing.s,
        alignSelf: 'flex-start',
    },
    statsGrid: {
        flexDirection: 'row',
        gap: theme.spacing.m,
    },
    statCard: {
        flex: 1,
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.l,
        borderRadius: theme.borderRadius.l,
        alignItems: 'center',
    },
    statValue: {
        ...theme.typography.h1,
        color: theme.colors.primary,
    },
    statLabel: {
        ...theme.typography.caption,
        color: theme.colors.textSecondary,
    },
});
