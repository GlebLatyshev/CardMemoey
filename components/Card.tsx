
import React, { useEffect, useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  View
} from 'react-native';

interface CardProps {
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
  onPress: () => void;
  size?: number;
}

const Card: React.FC<CardProps> = ({ 
  emoji, 
  isFlipped, 
  isMatched, 
  onPress,
  size = 70 
}) => {
  const flipAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(flipAnimation, {
      toValue: isFlipped ? 1 : 0,
      friction: 8,
      tension: 10,
      useNativeDriver: true,
    }).start();
  }, [isFlipped]);

  const frontAnimatedStyle = {
    transform: [
      {
        rotateY: flipAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '180deg'],
        }),
      },
    ],
  };

  const backAnimatedStyle = {
    transform: [
      {
        rotateY: flipAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: ['180deg', '360deg'],
        }),
      },
    ],
  };

  if (isMatched) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <View style={[styles.card, styles.matchedCard, { width: size, height: size }]}>
          <Text style={[styles.emoji, { fontSize: size * 0.4 }]}>{emoji}</Text>
        </View>
      </View>
    );
  }

  return (
    <TouchableOpacity 
      onPress={onPress} 
      activeOpacity={0.7}
      style={[styles.container, { width: size, height: size }]}
    >
      <View>
        <Animated.View style={[
          styles.card, 
          styles.cardFront, 
          frontAnimatedStyle,
          { width: size, height: size }
        ]}>
          <Text style={[styles.emoji, { fontSize: size * 0.4 }]}>❓</Text>
        </Animated.View>
        <Animated.View style={[
          styles.card, 
          styles.cardBack, 
          backAnimatedStyle,
          { width: size, height: size }
        ]}>
          <Text style={[styles.emoji, { fontSize: size * 0.4 }]}>{emoji}</Text>
        </Animated.View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 4,
  },
  card: {
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backfaceVisibility: 'hidden',
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardFront: {
    backgroundColor: '#FF6B6B',
    borderWidth: 2,
    borderColor: '#FF4949',
  },
  cardBack: {
    backgroundColor: '#4ECDC4',
    borderWidth: 2,
    borderColor: '#45B7AA',
  },
  matchedCard: {
    backgroundColor: '#95E1D3',
    borderWidth: 2,
    borderColor: '#8EC9C0',
  },
  emoji: {
    textAlign: 'center',
  },
});

export default Card;