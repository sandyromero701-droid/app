import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

const MENU_DATA = {
  azulitos_rojitos: {
    title: 'Azulitos y Rojitos',
    icon: 'beer',
    color: '#3B82F6',
    prices: [
      { quantity: 2, price: 160 },
      { quantity: 3, price: 230 },
      { quantity: 4, price: 300 },
      { quantity: 5, price: 360 },
    ],
  },
  mojitos: {
    title: 'Mojitos',
    icon: 'leaf',
    color: '#22C55E',
    prices: [
      { quantity: 2, price: 170 },
      { quantity: 3, price: 245 },
      { quantity: 4, price: 330 },
      { quantity: 5, price: 410 },
    ],
  },
};

export default function Menu() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Menú y Promociones</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* VIP Banner */}
        <View style={styles.vipBanner}>
          <Ionicons name="star" size={24} color="#FCD34D" />
          <View style={styles.vipInfo}>
            <Text style={styles.vipTitle}>Promociones para Clientes VIP</Text>
            <Text style={styles.vipSubtitle}>Precios exclusivos siempre</Text>
          </View>
        </View>

        {/* Menu Sections */}
        {Object.entries(MENU_DATA).map(([key, section]) => (
          <View key={key} style={styles.menuSection}>
            <View style={styles.sectionHeader}>
              <Ionicons name={section.icon as any} size={28} color={section.color} />
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
            <View style={styles.priceList}>
              {section.prices.map((item, index) => (
                <View key={index} style={styles.priceItem}>
                  <Text style={styles.quantity}>{item.quantity}x</Text>
                  <View style={styles.priceLine} />
                  <Text style={styles.price}>${item.price}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}

        {/* Points Info */}
        <View style={styles.pointsSection}>
          <Text style={styles.pointsSectionTitle}>Sistema de Puntos</Text>
          <View style={styles.pointsCard}>
            <View style={styles.pointsItem}>
              <View style={[styles.pointsBadge, { backgroundColor: '#9333EA' }]}>
                <Ionicons name="cart" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.pointsInfo}>
                <Text style={styles.pointsAction}>Por cada compra</Text>
                <Text style={styles.pointsValue}>+3 puntos</Text>
              </View>
            </View>
            <View style={styles.pointsItem}>
              <View style={[styles.pointsBadge, { backgroundColor: '#EC4899' }]}>
                <Ionicons name="camera" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.pointsInfo}>
                <Text style={styles.pointsAction}>Historia en redes</Text>
                <Text style={styles.pointsValue}>+7 puntos</Text>
              </View>
            </View>
            <View style={styles.rewardInfo}>
              <Ionicons name="gift" size={24} color="#22C55E" />
              <Text style={styles.rewardText}>50 puntos = Bebida GRATIS</Text>
            </View>
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 44,
  },
  scrollContent: {
    padding: 20,
  },
  vipBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  vipInfo: {
    marginLeft: 12,
  },
  vipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FCD34D',
  },
  vipSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  menuSection: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  priceList: {
    gap: 12,
  },
  priceItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantity: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    width: 50,
  },
  priceLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#374151',
    marginHorizontal: 12,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#22C55E',
  },
  pointsSection: {
    marginTop: 8,
  },
  pointsSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  pointsCard: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 20,
  },
  pointsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  pointsBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pointsInfo: {
    marginLeft: 16,
  },
  pointsAction: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  pointsValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#22C55E',
  },
  rewardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#064E3B',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  rewardText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#22C55E',
  },
});
