// App.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import LevelsScreen from '../MemoryCard-F4R1jw/screens/LevelsScreen';
import GameScreen from '../MemoryCard-F4R1jw/screens/GameScreen';

const Stack = createStackNavigator();

const App: React.FC = () => {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Levels"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#4ECDC4',
            },
            headerTintColor: 'white',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen
            name="Levels"
            component={LevelsScreen}
            options={{ title: 'Уровни' }}
          />
          <Stack.Screen
            name="Game"
            component={GameScreen}
            options={{ title: 'Игра' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;