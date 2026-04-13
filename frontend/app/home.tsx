import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import PointsProgress from '../src/components/PointsProgress';

const { width } = Dimensions.get('window');

export default function Home() {
  const router = useRouter();
  const { user, refreshUser, logout } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!user) {
      router.replace('/');
    }
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshUser();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  if (!user) return null;

  const isAdmin = user.role === 'admin';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#9333EA"
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>¡Hola, {user.name.split(' ')[0]}!</Text>
            {user.is_vip && (
              <View style={styles.vipBadge}>
                <Ionicons name="star" size={14} color="#FCD34D" />
                <Text style={styles.vipText}>Cliente VIP</Text>
              </View>
            )}
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Ionicons name="log-out-outline" size={24} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Points Progress */}
        <PointsProgress points={user.points} />

        {/* Info Cards */}
        <View style={styles.infoCards}>
          <View style={styles.infoCard}>
            <Ionicons name="cart" size={28} color="#9333EA" />
            <Text style={styles.infoValue}>{user.total_purchases}</Text>
            <Text style={styles.infoLabel}>Compras</Text>
          </View>
          <View style={styles.infoCard}>
            <Ionicons name="star" size={28} color="#FCD34D" />
            <Text style={styles.infoValue}>{user.points}</Text>
            <Text style={styles.infoLabel}>Puntos</Text>
          </View>
        </View>

        {/* How to earn points */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>¿Cómo ganar puntos?</Text>
          <View style={styles.earnCard}>
            <View style={styles.earnItem}>
              <View style={styles.earnIconContainer}>
                <Ionicons name="cart" size={24} color="#FCD34D" />
              </View>
              <View style={styles.earnInfo}>
                <Text style={styles.earnTitle}>Por cada compra</Text>
                <Text style={styles.earnPoints}>+3 puntos</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.earnItem}>
              <View style={styles.earnIconContainer}>
                <Ionicons name="camera" size={24} color="#FCD34D" />
              </View>
              <View style={styles.earnInfo}>
                <Text style={styles.earnTitle}>Sube historia etiquetándonos</Text>
                <Text style={styles.earnPoints}>+7 puntos</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Acciones Rápidas</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/menu')}
            >
              <Ionicons name="restaurant" size={28} color="#FFFFFF" />
              <Text style={styles.actionText}>Menú</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/history')}
            >
              <Ionicons name="time" size={28} color="#FFFFFF" />
              <Text style={styles.actionText}>Historial</Text>
            </TouchableOpacity>
            {isAdmin && (
              <TouchableOpacity
                style={[styles.actionButton, styles.adminButton]}
                onPress={() => router.push('/admin')}
              >
                <Ionicons name="settings" size={28} color="#FFFFFF" />
                <Text style={styles.actionText}>Admin</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Promo Banner */}
        <View style={styles.promoBanner}>
          <Image
            source={{ uri: 'https://customer-assets.emergentagent.com/job_play-store-installer/artifacts/i0hsk7l9_Gana%20puntos%20y%20disfruta%20gratis%20tu%20bebida.png' }}
            style={styles.promoImage}
            resizeMode="cover"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F1A',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  vipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  vipText: {
    color: '#FCD34D',
    fontWeight: 'bold',
    fontSize: 14,
  },
  logoutButton: {
    padding: 8,
  },
  infoCards: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: 16,
  },
  infoCard: {
    flex: 1,
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  infoValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  earnCard: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 16,
  },
  earnItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  earnIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2D2D3D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  earnInfo: {
    marginLeft: 16,
    flex: 1,
  },
  earnTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  earnPoints: {
    fontSize: 18,
    color: '#22C55E',
    fontWeight: 'bold',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#374151',
    marginVertical: 4,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#9333EA',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  adminButton: {
    backgroundColor: '#DC2626',
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  promoBanner: {
    marginTop: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  promoImage: {
    width: '100%',
    height: 200,
    borderRadius: 16,
  },
});
