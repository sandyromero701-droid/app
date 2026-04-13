import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PointsProgressProps {
  points: number;
  maxPoints?: number;
}

export default function PointsProgress({ points, maxPoints = 50 }: PointsProgressProps) {
  const progress = Math.min(points / maxPoints, 1);
  const remaining = Math.max(maxPoints - points, 0);
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.pointsContainer}>
          <Ionicons name="star" size={28} color="#FCD34D" />
          <Text style={styles.pointsText}>{points}</Text>
          <Text style={styles.pointsLabel}>puntos</Text>
        </View>
        {points >= maxPoints ? (
          <View style={styles.rewardReady}>
            <Ionicons name="gift" size={24} color="#22C55E" />
            <Text style={styles.rewardText}>¡Bebida GRATIS!</Text>
          </View>
        ) : (
          <Text style={styles.remainingText}>Te faltan {remaining} puntos</Text>
        )}
      </View>
      
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${progress * 100}%` }]} />
      </View>
      
      <View style={styles.footer}>
        <Text style={styles.footerText}>0</Text>
        <Text style={styles.footerText}>{maxPoints} = Bebida GRATIS</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 20,
    marginVertical: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  pointsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pointsText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FCD34D',
  },
  pointsLabel: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  remainingText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  rewardReady: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#064E3B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  rewardText: {
    color: '#22C55E',
    fontWeight: 'bold',
  },
  progressBarContainer: {
    height: 12,
    backgroundColor: '#374151',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#9333EA',
    borderRadius: 6,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  footerText: {
    fontSize: 12,
    color: '#6B7280',
  },
});
