// app/(tabs)/index.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { LEVELS } from '../../constants/levels';

export default function LevelsScreen() {
  const [completedLevels, setCompletedLevels] = useState<{ [key: number]: number }>({});

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const progress = await AsyncStorage.getItem('gameProgress');
      if (progress) {
        setCompletedLevels(JSON.parse(progress));
      }
    } catch (error) {
      console.error('Error loading progress:', error);
    }
  };

  const isLevelUnlocked = (levelId: number) => {
    if (levelId === 1) return true;
    return completedLevels[levelId - 1] !== undefined;
  };

  const startLevel = (levelId: number) => {
    router.push({
      pathname: '/game',
      params: { levelId: levelId.toString() }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Memory Cards</Text>
        <Text style={styles.subtitle}>Мини игра память</Text>
      </View>

      <ScrollView contentContainerStyle={styles.levelsContainer}>
        {LEVELS.map((level) => {
          const unlocked = isLevelUnlocked(level.id);
          const completed = completedLevels[level.id];
          
          return (
            <TouchableOpacity
              key={level.id}
              style={[
                styles.levelCard,
                unlocked ? styles.unlockedLevel : styles.lockedLevel
              ]}
              onPress={() => unlocked && startLevel(level.id)}
              disabled={!unlocked}
            >
              <View style={styles.levelInfo}>
                <Text style={styles.levelNumber}>Уровень {level.id}</Text>
                <Text style={styles.levelName}>{level.name}</Text>
                <View style={styles.levelDetails}>
                  <Text style={styles.detailText}>🎴 {level.pairs} пар</Text>
                  <Text style={styles.detailText}>⏱️ {level.timeLimit}с</Text>
                  <Text style={styles.detailText}>🏆 {level.reward}</Text>
                </View>
                {completed && (
                  <Text style={styles.completedText}>
                    Лучший счет: {completed}
                  </Text>
                )}
              </View>
              {!unlocked && (
                <View style={styles.lockIcon}>
                  <Text style={styles.lockText}>🔒</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  header: {
    padding: 20,
    backgroundColor: 'white',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4ECDC4',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  levelsContainer: {
    padding: 20,
  },
  levelCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  unlockedLevel: {
    opacity: 1,
  },
  lockedLevel: {
    opacity: 0.5,
    backgroundColor: '#E0E0E0',
  },
  levelInfo: {
    flex: 1,
  },
  levelNumber: {
    fontSize: 14,
    color: '#4ECDC4',
    fontWeight: '600',
  },
  levelName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginVertical: 5,
  },
  levelDetails: {
    flexDirection: 'row',
    marginTop: 10,
  },
  detailText: {
    marginRight: 15,
    color: '#666',
    fontSize: 14,
  },
  completedText: {
    marginTop: 10,
    color: '#4CAF50',
    fontWeight: '600',
  },
  lockIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 10,
  },
  lockText: {
    fontSize: 24,
  },
});