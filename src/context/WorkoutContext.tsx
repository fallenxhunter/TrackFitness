import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import { exercises as defaultExercises } from '../data/exercises';

export type ExerciseSet = {
    id: string;
    reps: number;
    weight: number;
    completed: boolean;
};

export type WorkoutExercise = {
    id: string;
    exerciseId: string;
    name: string;
    sets: ExerciseSet[];
};

export type WorkoutSession = {
    id: string;
    date: string; // ISO string
    exercises: WorkoutExercise[];
    durationSeconds: number;
    planId?: string; // Optional link to a plan
};

export type CustomExercise = {
    id: string;
    name: string;
    target: string;
};

export type WorkoutPlan = {
    id: string;
    name: string;
    exerciseIds: string[];
    lastSetCounts?: { [exerciseId: string]: number };
};

type WorkoutContextType = {
    history: WorkoutSession[];
    activeWorkout: WorkoutSession | null;
    allExercises: CustomExercise[]; // Merged default + custom
    workoutPlans: WorkoutPlan[];
    startWorkout: () => void;
    startWorkoutFromPlan: (planId: string) => void;
    finishWorkout: () => Promise<void>;
    addExerciseToWorkout: (exerciseId: string, name: string) => void;
    removeExerciseFromWorkout: (workoutExerciseId: string) => void;
    resetExerciseSets: (workoutExerciseId: string) => void;
    updateSet: (exerciseId: string, setId: string, data: Partial<ExerciseSet>) => void;
    addSet: (exerciseId: string) => void;
    removeSet: (exerciseId: string, setId: string) => void;
    addCustomExercise: (name: string, target: string) => Promise<void>;
    createWorkoutPlan: (name: string, exerciseIds: string[]) => Promise<void>;
    updateWorkoutPlan: (planId: string, name: string, exerciseIds: string[]) => Promise<void>;
    deleteWorkoutPlan: (planId: string) => Promise<void>;
};

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

export const WorkoutProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [history, setHistory] = useState<WorkoutSession[]>([]);
    const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(null);
    const [customExercises, setCustomExercises] = useState<CustomExercise[]>([]);
    const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);

    const allExercises = [...defaultExercises, ...customExercises];

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const historyData = await AsyncStorage.getItem('workout_history');
            if (historyData) setHistory(JSON.parse(historyData));

            const customExData = await AsyncStorage.getItem('custom_exercises');
            if (customExData) setCustomExercises(JSON.parse(customExData));

            const plansData = await AsyncStorage.getItem('workout_plans');
            if (plansData) setWorkoutPlans(JSON.parse(plansData));
        } catch (e) {
            console.error('Failed to load data', e);
        }
    };

    const startWorkout = () => {
        setActiveWorkout({
            id: uuidv4(),
            date: new Date().toISOString(),
            exercises: [],
            durationSeconds: 0,
        });
    };

    const startWorkoutFromPlan = (planId: string) => {
        const plan = workoutPlans.find(p => p.id === planId);
        if (!plan) return;

        const exercises: WorkoutExercise[] = plan.exerciseIds.map(exId => {
            const exDef = allExercises.find(e => e.id === exId);
            const setTargetCount = plan.lastSetCounts ? (plan.lastSetCounts[exId] || 1) : 1;

            // Create the correct number of sets
            const sets: ExerciseSet[] = [];
            for (let i = 0; i < setTargetCount; i++) {
                sets.push({ id: uuidv4(), reps: 0, weight: 0, completed: false });
            }

            return {
                id: uuidv4(),
                exerciseId: exId,
                name: exDef ? exDef.name : 'Unknown Exercise',
                sets
            };
        });

        setActiveWorkout({
            id: uuidv4(),
            date: new Date().toISOString(),
            exercises,
            durationSeconds: 0,
            planId,
        });
    };

    const finishWorkout = async () => {
        if (!activeWorkout) return;

        // If this was a planned workout, update the set counts for next time
        if (activeWorkout.planId) {
            const planIndex = workoutPlans.findIndex(p => p.id === activeWorkout.planId);
            if (planIndex !== -1) {
                const updatedPlans = [...workoutPlans];
                const plan = updatedPlans[planIndex];

                const newSetCounts: { [key: string]: number } = plan.lastSetCounts || {};

                activeWorkout.exercises.forEach(ex => {
                    newSetCounts[ex.exerciseId] = ex.sets.length;
                });

                updatedPlans[planIndex] = {
                    ...plan,
                    lastSetCounts: newSetCounts
                };

                setWorkoutPlans(updatedPlans);
                await AsyncStorage.setItem('workout_plans', JSON.stringify(updatedPlans));
            }
        }

        const newHistory = [activeWorkout, ...history];
        setHistory(newHistory);
        setActiveWorkout(null);

        try {
            await AsyncStorage.setItem('workout_history', JSON.stringify(newHistory));
        } catch (e) {
            console.error('Failed to save history', e);
        }
    };

    const addExerciseToWorkout = (exerciseId: string, name: string) => {
        if (!activeWorkout) return;

        const newExercise: WorkoutExercise = {
            id: uuidv4(),
            exerciseId,
            name,
            sets: [{ id: uuidv4(), reps: 0, weight: 0, completed: false }],
        };

        setActiveWorkout({
            ...activeWorkout,
            exercises: [...activeWorkout.exercises, newExercise],
        });
    };

    const updateSet = (exerciseId: string, setId: string, data: Partial<ExerciseSet>) => {
        if (!activeWorkout) return;

        const updatedExercises = activeWorkout.exercises.map(ex => {
            if (ex.id === exerciseId) {
                return {
                    ...ex,
                    sets: ex.sets.map(set => set.id === setId ? { ...set, ...data } : set)
                };
            }
            return ex;
        });

        setActiveWorkout({ ...activeWorkout, exercises: updatedExercises });
    };

    const addSet = (exerciseId: string) => {
        if (!activeWorkout) return;

        const updatedExercises = activeWorkout.exercises.map(ex => {
            if (ex.id === exerciseId) {
                const lastSet = ex.sets[ex.sets.length - 1];
                return {
                    ...ex,
                    sets: [...ex.sets, {
                        id: uuidv4(),
                        reps: lastSet ? lastSet.reps : 0,
                        weight: lastSet ? lastSet.weight : 0,
                        completed: false
                    }]
                };
            }
            return ex;
        });

        setActiveWorkout({ ...activeWorkout, exercises: updatedExercises });
    };

    const removeSet = (exerciseId: string, setId: string) => {
        if (!activeWorkout) return;

        const updatedExercises = activeWorkout.exercises.map(ex => {
            if (ex.id === exerciseId) {
                return {
                    ...ex,
                    sets: ex.sets.filter(set => set.id !== setId)
                };
            }
            return ex;
        });

        setActiveWorkout({ ...activeWorkout, exercises: updatedExercises });
    };

    const removeExerciseFromWorkout = (workoutExerciseId: string) => {
        if (!activeWorkout) return;

        const updatedExercises = activeWorkout.exercises.filter(ex => ex.id !== workoutExerciseId);
        setActiveWorkout({ ...activeWorkout, exercises: updatedExercises });
    };

    const resetExerciseSets = (workoutExerciseId: string) => {
        if (!activeWorkout) return;

        const updatedExercises = activeWorkout.exercises.map(ex => {
            if (ex.id === workoutExerciseId) {
                // Reset to 1 empty set
                return {
                    ...ex,
                    sets: [{ id: uuidv4(), reps: 0, weight: 0, completed: false }]
                };
            }
            return ex;
        });

        setActiveWorkout({ ...activeWorkout, exercises: updatedExercises });
    };

    const addCustomExercise = async (name: string, target: string) => {
        const newExercise: CustomExercise = {
            id: uuidv4(),
            name,
            target,
        };
        const updatedCustom = [...customExercises, newExercise];
        setCustomExercises(updatedCustom);
        await AsyncStorage.setItem('custom_exercises', JSON.stringify(updatedCustom));
    };

    const createWorkoutPlan = async (name: string, exerciseIds: string[]) => {
        const newPlan: WorkoutPlan = {
            id: uuidv4(),
            name,
            exerciseIds,
        };
        const updatedPlans = [...workoutPlans, newPlan];
        setWorkoutPlans(updatedPlans);
        await AsyncStorage.setItem('workout_plans', JSON.stringify(updatedPlans));
    };

    const updateWorkoutPlan = async (planId: string, name: string, exerciseIds: string[]) => {
        const updatedPlans = workoutPlans.map(p => {
            if (p.id === planId) {
                return { ...p, name, exerciseIds };
            }
            return p;
        });
        setWorkoutPlans(updatedPlans);
        await AsyncStorage.setItem('workout_plans', JSON.stringify(updatedPlans));
    };

    const deleteWorkoutPlan = async (planId: string) => {
        const updatedPlans = workoutPlans.filter(p => p.id !== planId);
        setWorkoutPlans(updatedPlans);
        await AsyncStorage.setItem('workout_plans', JSON.stringify(updatedPlans));
    };

    return (
        <WorkoutContext.Provider value={{
            history,
            activeWorkout,
            allExercises,
            workoutPlans,
            startWorkout,
            startWorkoutFromPlan,
            finishWorkout,
            addExerciseToWorkout,
            removeExerciseFromWorkout,
            resetExerciseSets,
            updateSet,
            addSet,
            removeSet,
            addCustomExercise,
            createWorkoutPlan,
            updateWorkoutPlan,
            deleteWorkoutPlan,
        }}>
            {children}
        </WorkoutContext.Provider>
    );
};

export const useWorkout = () => {
    const context = useContext(WorkoutContext);
    if (context === undefined) {
        throw new Error('useWorkout must be used within a WorkoutProvider');
    }
    return context;
};
