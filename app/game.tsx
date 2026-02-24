
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import GameScreen from '../screens/GameScreen';

export default function Game() {
  const { levelId } = useLocalSearchParams();
  
  const handleGoBack = () => {
    router.back();
  };

  const handleNextLevel = (nextLevelId: number) => {
    router.replace({
      pathname: '/game',
      params: { levelId: nextLevelId.toString() }
    });
  };

  return (
    <View style={styles.container}>
      <GameScreen 
        levelId={Number(levelId)} 
        onBack={handleGoBack}
        onNextLevel={handleNextLevel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
});