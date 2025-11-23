import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type UserProfile = {
    name: string;
    age: number;
    height: number; // in cm
    weight: number; // in kg
    gender: 'Male' | 'Female' | 'Other';
    goal: 'Muscle Gain' | 'Fat Loss' | 'Maintenance';
    weeklyGoalDays: number;
};

type UserContextType = {
    user: UserProfile | null;
    isOnboarded: boolean;
    isLoading: boolean;
    updateUser: (profile: UserProfile) => Promise<void>;
    clearUser: () => Promise<void>;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [isOnboarded, setIsOnboarded] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const userData = await AsyncStorage.getItem('user_profile');
            if (userData) {
                setUser(JSON.parse(userData));
                setIsOnboarded(true);
            }
        } catch (e) {
            console.error('Failed to load user', e);
        } finally {
            setIsLoading(false);
        }
    };

    const updateUser = async (profile: UserProfile) => {
        try {
            await AsyncStorage.setItem('user_profile', JSON.stringify(profile));
            setUser(profile);
            setIsOnboarded(true);
        } catch (e) {
            console.error('Failed to save user', e);
        }
    };

    const clearUser = async () => {
        try {
            await AsyncStorage.removeItem('user_profile');
            setUser(null);
            setIsOnboarded(false);
        } catch (e) {
            console.error('Failed to clear user', e);
        }
    };

    return (
        <UserContext.Provider value={{ user, isOnboarded, isLoading, updateUser, clearUser }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};
