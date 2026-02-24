// screens/GameScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  SafeAreaView,
  Modal,
  Dimensions,
  BackHandler
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import Card from '../components/Card';
import { Card as CardType } from '../types';
import { LEVELS, EMOJIS } from '../constants/levels';

const { width } = Dimensions.get('window');

interface GameScreenProps {
  levelId: number;
  onBack?: () => void;
  onNextLevel?: (nextLevelId: number) => void;
}

const GameScreen: React.FC<GameScreenProps> = ({ 
  levelId, 
  onBack: propOnBack,
  onNextLevel: propOnNextLevel 
}) => {
  const navigation = useNavigation();
  const level = LEVELS.find(l => l.id === levelId) || LEVELS[0];

  const [cards, setCards] = useState<CardType[]>([]);
  const [flippedIndexes, setFlippedIndexes] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [timeLeft, setTimeLeft] = useState(level.timeLimit);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [canFlip, setCanFlip] = useState(true);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  
  const timeoutRef = useRef<NodeJS.Timeout>();

  // Обработка нажатия кнопки назад на Android
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      handleGoBack();
      return true;
    });

    return () => backHandler.remove();
  }, []);

  // Инициализация игры
  useEffect(() => {
    initializeGame();
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [level]);

  // Таймер
  useEffect(() => {
    if (timeLeft > 0 && !gameOver && !gameWon) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !gameWon && cards.length > 0) {
      setGameOver(true);
      Alert.alert(
        'Время вышло! ⏰', 
        'Попробуйте еще раз быстрее',
        [
          { text: 'Заново', onPress: initializeGame },
          { text: 'К уровням', onPress: handleGoBack }
        ]
      );
    }
  }, [timeLeft, gameOver, gameWon]);

  // Проверка победы
  useEffect(() => {
    if (matches === level.pairs && matches > 0 && !gameWon) {
      const score = calculateScore();
      setFinalScore(score);
      setGameWon(true);
      saveProgress(level.id, score);
      
      // Показываем модальное окно победы вместо Alert
      setShowVictoryModal(true);
    }
  }, [matches]);

  const handleGoBack = () => {
    // Если передан проп onBack, используем его, иначе используем navigation.goBack()
    if (propOnBack) {
      propOnBack();
    } else {
      navigation.goBack();
    }
  };

  const initializeGame = () => {
    // Очищаем предыдущий таймаут
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    const selectedEmojis = EMOJIS.slice(0, level.pairs);
    const cardPairs = [...selectedEmojis, ...selectedEmojis];
    const shuffledCards = shuffleArray(cardPairs).map((emoji, index) => ({
      id: index,
      emoji,
      isFlipped: false,
      isMatched: false,
    }));
    
    setCards(shuffledCards);
    setFlippedIndexes([]);
    setMoves(0);
    setMatches(0);
    setTimeLeft(level.timeLimit);
    setGameOver(false);
    setGameWon(false);
    setCanFlip(true);
    setShowVictoryModal(false);
  };

  const shuffleArray = (array: any[]) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const handleCardPress = (index: number) => {
    // Проверяем можно ли нажимать на карточку
    if (
      !canFlip ||
      gameOver ||
      gameWon ||
      cards[index].isMatched ||
      flippedIndexes.includes(index) ||
      flippedIndexes.length === 2
    ) {
      return;
    }

    // Переворачиваем карточку
    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);

    const newFlippedIndexes = [...flippedIndexes, index];
    setFlippedIndexes(newFlippedIndexes);

    // Если перевернули вторую карточку
    if (newFlippedIndexes.length === 2) {
      setMoves(moves + 1);
      setCanFlip(false); // Блокируем новые нажатия
      checkMatch(newFlippedIndexes[0], newFlippedIndexes[1]);
    }
  };

  const checkMatch = (index1: number, index2: number) => {
    // Очищаем предыдущий таймаут
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (cards[index1].emoji === cards[index2].emoji) {
      // Найдена пара
      const newCards = [...cards];
      newCards[index1].isMatched = true;
      newCards[index2].isMatched = true;
      newCards[index1].isFlipped = false;
      newCards[index2].isFlipped = false;
      
      // Обновляем состояние карточек
      setCards(newCards);
      
      // Обновляем счетчик совпадений
      setMatches(prevMatches => prevMatches + 1);
      
      // Сбрасываем перевернутые индексы и разблокируем нажатия
      setFlippedIndexes([]);
      setCanFlip(true);
      
    } else {
      // Не совпадают - переворачиваем обратно через 1 секунду
      timeoutRef.current = setTimeout(() => {
        const newCards = [...cards];
        newCards[index1].isFlipped = false;
        newCards[index2].isFlipped = false;
        setCards(newCards);
        setFlippedIndexes([]);
        setCanFlip(true);
      }, 1000);
    }
  };

  const calculateScore = () => {
    const timeBonus = timeLeft * 10;
    const movesPenalty = moves * 2;
    const baseReward = level.reward;
    const totalScore = baseReward + timeBonus - movesPenalty;
    return Math.max(0, totalScore);
  };

  const saveProgress = async (levelId: number, score: number) => {
    try {
      const progress = await AsyncStorage.getItem('gameProgress');
      const progressData = progress ? JSON.parse(progress) : {};
      progressData[levelId] = Math.max(progressData[levelId] || 0, score);
      await AsyncStorage.setItem('gameProgress', JSON.stringify(progressData));
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };

  const handleNextLevel = () => {
    setShowVictoryModal(false);
    if (levelId < LEVELS.length) {
      if (propOnNextLevel) {
        propOnNextLevel(levelId + 1);
      } else {
         
        navigation.navigate('Game' as never, { levelId: levelId + 1 } as never);
      }
    } else {
      Alert.alert(
        'Поздравляем! 🎉',
        'Вы прошли все уровни! Это великолепный результат!',
        [{ text: 'К уровням', onPress: handleGoBack }]
      );
    }
  };

  const getCardSize = () => {
    const baseSize = 70;
    if (level.grid > 4) {
      return Math.min(baseSize, (width - 60) / level.grid);
    }
    return baseSize;
  };

  const cardSize = getCardSize();

  return (
    <SafeAreaView style={styles.container}>
      {/* Верхняя панель с статистикой */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        
        <View style={styles.statsContainer}>
          <Text style={styles.levelText}>
            Уровень {level.id}: {level.name}
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{matches}/{level.pairs}</Text>
              <Text style={styles.statLabel}>Найдено</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{moves}</Text>
              <Text style={styles.statLabel}>Ходы</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, timeLeft < 10 && styles.warningText]}>
                {timeLeft}с
              </Text>
              <Text style={styles.statLabel}>Время</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.resetButton} onPress={initializeGame}>
          <Text style={styles.resetButtonText}>↻</Text>
        </TouchableOpacity>
      </View>

      {/* Игровое поле */}
      <ScrollView 
        contentContainerStyle={styles.gameBoard}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.grid, { 
          width: Math.min(level.grid * (cardSize + 10), width - 40),
          gap: 8
        }]}>
          {cards.map((card, index) => (
            <Card
              key={`${card.id}-${card.emoji}-${index}`}
              emoji={card.emoji}
              isFlipped={card.isFlipped}
              isMatched={card.isMatched}
              onPress={() => handleCardPress(index)}
              size={cardSize}
            />
          ))}
        </View>
      </ScrollView>

      {/* Модальное окно победы */}
      <Modal
        visible={showVictoryModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowVictoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Победа! 🎉</Text>
            
            <View style={styles.modalStats}>
              <View style={styles.modalStatItem}>
                <Text style={styles.modalStatLabel}>Найдено пар</Text>
                <Text style={styles.modalStatValue}>{matches}/{level.pairs}</Text>
              </View>
              <View style={styles.modalStatItem}>
                <Text style={styles.modalStatLabel}>Сделано ходов</Text>
                <Text style={styles.modalStatValue}>{moves}</Text>
              </View>
              <View style={styles.modalStatItem}>
                <Text style={styles.modalStatLabel}>Осталось времени</Text>
                <Text style={styles.modalStatValue}>{timeLeft}с</Text>
              </View>
              <View style={styles.modalStatDivider} />
              <View style={styles.modalStatItem}>
                <Text style={styles.modalStatLabel}>Базовые очки</Text>
                <Text style={styles.modalStatValue}>+{level.reward}</Text>
              </View>
              <View style={styles.modalStatItem}>
                <Text style={styles.modalStatLabel}>Бонус за время</Text>
                <Text style={styles.modalStatValue}>+{timeLeft * 10}</Text>
              </View>
              <View style={styles.modalStatItem}>
                <Text style={styles.modalStatLabel}>Штраф за ходы</Text>
                <Text style={styles.modalStatValue}>-{moves * 2}</Text>
              </View>
              <View style={styles.modalStatDivider} />
              <View style={styles.modalStatItem}>
                <Text style={styles.modalTotalLabel}>ИТОГО</Text>
                <Text style={styles.modalTotalValue}>{finalScore}</Text>
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonSecondary]} 
                onPress={() => {
                  setShowVictoryModal(false);
                  handleGoBack();
                }}
              >
                <Text style={styles.modalButtonTextSecondary}>К уровням</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonPrimary]} 
                onPress={handleNextLevel}
              >
                <Text style={styles.modalButtonTextPrimary}>
                  {levelId < LEVELS.length ? 'Следующий уровень →' : 'Завершить'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F2F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  backButtonText: {
    fontSize: 24,
    color: '#4ECDC4',
    fontWeight: '600',
  },
  statsContainer: {
    flex: 1,
    marginHorizontal: 10,
  },
  levelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4ECDC4',
    marginBottom: 5,
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 20,
    padding: 8,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  statLabel: {
    fontSize: 11,
    color: '#95A5A6',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 25,
    backgroundColor: '#E0E0E0',
  },
  warningText: {
    color: '#E74C3C',
  },
  resetButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4ECDC4',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4ECDC4',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  resetButtonText: {
    fontSize: 24,
    color: 'white',
    fontWeight: '600',
  },
  gameBoard: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Стили для модального окна
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 25,
    padding: 25,
    width: width - 40,
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4ECDC4',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalStats: {
    backgroundColor: '#F8F9FA',
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
  },
  modalStatItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  modalStatLabel: {
    fontSize: 14,
    color: '#7F8C8D',
  },
  modalStatValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
  },
  modalStatDivider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 8,
  },
  modalTotalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  modalTotalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4ECDC4',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonPrimary: {
    backgroundColor: '#4ECDC4',
    shadowColor: '#4ECDC4',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  modalButtonSecondary: {
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#4ECDC4',
  },
  modalButtonTextPrimary: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  modalButtonTextSecondary: {
    color: '#4ECDC4',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default GameScreen;