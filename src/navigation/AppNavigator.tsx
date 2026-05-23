import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';

import { useAppStore } from '../store';
import { COLORS } from '../constants';
import { ScreenId } from '../types';

import OnboardingScreen from '../screens/OnboardingScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import HomeScreen from '../screens/HomeScreen';
import CalendarScreen from '../screens/CalendarScreen';
import RemindersScreen from '../screens/RemindersScreen';
import SearchScreen from '../screens/SearchScreen';
import InboxScreen from '../screens/InboxScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import PasswordScreen from '../screens/PasswordScreen';
import DataScreen from '../screens/DataScreen';
import ActivityScreen from '../screens/ActivityScreen';
import NotificationSoundScreen from '../screens/NotificationSoundScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import AppVersionScreen from '../screens/AppVersionScreen';
import AddScreen from '../screens/AddScreen';
import TimePickerScreen from '../screens/TimePickerScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function HomeIcon({ focused }: { focused: boolean }) {
  return (
    <View style={{ opacity: focused ? 1 : 0.22 }}>
      <Text style={{ fontSize: 24 }}>🏠</Text>
    </View>
  );
}

function CalendarIcon({ focused }: { focused: boolean }) {
  return (
    <View style={{ opacity: focused ? 1 : 0.22 }}>
      <Text style={{ fontSize: 24 }}>📅</Text>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
          backgroundColor: COLORS.wht,
          borderTopColor: COLORS.div,
          borderTopWidth: 1,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <HomeIcon focused={focused} /> }}
      />
      <Tab.Screen
        name="CalendarTab"
        component={CalendarScreen}
        options={{ tabBarIcon: ({ focused }) => <CalendarIcon focused={focused} /> }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { loggedIn, ob } = useAppStore();

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: COLORS.wht },
        }}
      >
        {!ob ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : !loggedIn ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="Reminders" component={RemindersScreen} />
            <Stack.Screen name="Search" component={SearchScreen} />
            <Stack.Screen name="Inbox" component={InboxScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Password" component={PasswordScreen} />
            <Stack.Screen name="Data" component={DataScreen} />
            <Stack.Screen name="Activity" component={ActivityScreen} />
            <Stack.Screen name="NotificationSound" component={NotificationSoundScreen} />
            <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
            <Stack.Screen name="AppVersion" component={AppVersionScreen} />
            <Stack.Screen
              name="Add"
              component={AddScreen}
              options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
            />
            <Stack.Screen
              name="TimePicker"
              component={TimePickerScreen}
              options={{ animation: 'fade', presentation: 'transparentModal' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}