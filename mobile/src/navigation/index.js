import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../screens/HomeScreen';
import AddPropertyScreen from '../screens/AddPropertyScreen';
import PropertyScreen from '../screens/PropertyScreen';
import AddExpenseScreen from '../screens/AddExpenseScreen';
import ExpenseDetailScreen from '../screens/ExpenseDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#FFFFFF' },
          headerTintColor: '#4F46E5',
          headerTitleStyle: { fontWeight: '700', color: '#111827' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: '#F8FAFC' },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AddProperty"
          component={AddPropertyScreen}
          options={({ route }) => ({
            title: route.params?.bien ? 'Modifier le bien' : 'Nouveau bien',
            presentation: 'modal',
          })}
        />
        <Stack.Screen
          name="Property"
          component={PropertyScreen}
          options={({ route }) => ({
            title: 'Dépenses',
            headerBackTitle: 'Accueil',
          })}
        />
        <Stack.Screen
          name="AddExpense"
          component={AddExpenseScreen}
          options={{
            title: 'Nouvelle dépense',
            presentation: 'modal',
            headerLeft: () => null,
          }}
        />
        <Stack.Screen
          name="ExpenseDetail"
          component={ExpenseDetailScreen}
          options={{ title: 'Détail', headerBackTitle: 'Retour' }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: 'Réglages', presentation: 'modal' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
