import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

const MENU_DATA = {
  micheladas: {
    title: 'Micheladas',
    items: ['Clásica', 'Cubana', 'Clamato (Caguama Completa)'],
  },
  especiales: {
    title: 'Especiales',
    items: ['Azulitos', 'Rojitos'],
    prices: [
      { quantity: 2, price: 160 },
      { quantity: 3, price: 230 },
      { quantity: 4, price: 300 },
      { quantity: 5, price: 360 },
    ],
  },
  refrescantes: {
    title: 'Refrescantes',
    items: ['Mojitos', 'Whisky', 'Paloma', 'Piña Colada'],
    mojitoPrices: [
      { quantity: 2, price: 170 },
      { quantity: 3, price: 245 },
      { quantity: 4, price: 330 },
      { quantity: 5, price: 410 },
    ],
  },
  preparados: {
    title: 'Preparados de 1 Litro',
    items: ['Sangría', 'Mineral', 'Squirt'],
  },
};

const SCHEDULE = [
  { day: 'Viernes', hours: '4:00 PM - 1:00 AM', color: '#EF4444' },
  { day: 'Sábado', hours: '2:00 PM - 3:00 AM', color: '#F59E0B' },
  { day: 'Domingo', hours: '11:00 AM - 4:00 PM', color: '#22C55E' },
];

const REFERRAL_DISCOUNTS = [
  { drinks: '1 Bebida', discount: '10%' },
  { drinks: '2 Bebidas', discount: '25%' },
  { drinks: '3+ Bebidas', discount: '30%' },
];

export default function Menu() {
  const router = useRouter();

  const openWhatsApp = () => {
    Linking.openURL('https://wa.me/5552149647');
  };

  const openInstagram = () => {
    Linking.openURL('https://instagram.com/micheladas_el_alucin');
  };

  const openFacebook = () => {
    Linking.openURL('https://facebook.com/micheladas.el.alucin');
  };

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

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Promo Banner */}
        <View style={styles.promoBanner}>
          <Image
            source={{ uri: 'https://customer-assets.emergentagent.com/job_play-store-installer/artifacts/b0f1iwcw_236bb88d-5c57-4057-95b8-8b83e3ecf695.png' }}
            style={styles.promoBannerImage}
            resizeMode="cover"
          />
        </View>

        {/* Schedule Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Horario de Servicio</Text>
          <View style={styles.scheduleCard}>
            {SCHEDULE.map((item, index) => (
              <View key={index} style={styles.scheduleItem}>
                <View style={[styles.dayBadge, { backgroundColor: item.color }]}>
                  <Text style={styles.dayText}>{item.day}</Text>
                </View>
                <Text style={styles.hoursText}>{item.hours}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* VIP Promotions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Promociones VIP</Text>
          <View style={styles.vipBanner}>
            <Ionicons name="star" size={24} color="#FCD34D" />
            <View style={styles.vipInfo}>
              <Text style={styles.vipTitle}>Clientes VIP</Text>
              <Text style={styles.vipSubtitle}>Precios exclusivos siempre</Text>
            </View>
          </View>
        </View>

        {/* Especiales Prices */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Azulitos y Rojitos</Text>
          <View style={styles.priceCard}>
            {MENU_DATA.especiales.prices?.map((item, index) => (
              <View key={index} style={styles.priceItem}>
                <Text style={styles.quantity}>{item.quantity}x</Text>
                <View style={styles.priceLine} />
                <Text style={styles.price}>${item.price}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Mojitos Prices */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mojitos</Text>
          <View style={styles.priceCard}>
            {MENU_DATA.refrescantes.mojitoPrices?.map((item, index) => (
              <View key={index} style={styles.priceItem}>
                <Text style={styles.quantity}>{item.quantity}x</Text>
                <View style={styles.priceLine} />
                <Text style={styles.price}>${item.price}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Full Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Menú Completo</Text>
          
          <View style={styles.menuCard}>
            <Text style={styles.menuCategory}>Micheladas</Text>
            {MENU_DATA.micheladas.items.map((item, idx) => (
              <Text key={idx} style={styles.menuItem}>• {item}</Text>
            ))}
          </View>

          <View style={styles.menuCard}>
            <Text style={styles.menuCategory}>Especiales</Text>
            {MENU_DATA.especiales.items.map((item, idx) => (
              <Text key={idx} style={styles.menuItem}>• {item}</Text>
            ))}
          </View>

          <View style={styles.menuCard}>
            <Text style={styles.menuCategory}>Refrescantes</Text>
            {MENU_DATA.refrescantes.items.map((item, idx) => (
              <Text key={idx} style={styles.menuItem}>• {item}</Text>
            ))}
          </View>

          <View style={styles.menuCard}>
            <Text style={styles.menuCategory}>Preparados de 1 Litro</Text>
            {MENU_DATA.preparados.items.map((item, idx) => (
              <Text key={idx} style={styles.menuItem}>• {item}</Text>
            ))}
          </View>
        </View>

        {/* Referral Program */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>¿Vienes Referido?</Text>
          <View style={styles.referralCard}>
            <Text style={styles.referralSubtitle}>Descuento en tu primera compra</Text>
            {REFERRAL_DISCOUNTS.map((item, index) => (
              <View key={index} style={styles.referralItem}>
                <Text style={styles.referralDrinks}>{item.drinks}</Text>
                <Text style={styles.referralDiscount}>{item.discount}</Text>
              </View>
            ))}
            <Text style={styles.referralNote}>
              ¡Aplica también para quien te refirió!
            </Text>
          </View>
        </View>

        {/* Points Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sistema de Puntos</Text>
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

        {/* Social Media & Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Síguenos</Text>
          <View style={styles.socialButtons}>
            <TouchableOpacity style={[styles.socialBtn, styles.whatsappBtn]} onPress={openWhatsApp}>
              <Ionicons name="logo-whatsapp" size={24} color="#FFFFFF" />
              <Text style={styles.socialBtnText}>WhatsApp</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.socialBtn, styles.instagramBtn]} onPress={openInstagram}>
              <Ionicons name="logo-instagram" size={24} color="#FFFFFF" />
              <Text style={styles.socialBtnText}>Instagram</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.socialBtn, styles.facebookBtn]} onPress={openFacebook}>
              <Ionicons name="logo-facebook" size={24} color="#FFFFFF" />
              <Text style={styles.socialBtnText}>Facebook</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Contact */}
        <View style={styles.contactSection}>
          <Text style={styles.contactTitle}>Pedidos a Domicilio</Text>
          <TouchableOpacity style={styles.phoneButton} onPress={openWhatsApp}>
            <Ionicons name="call" size={24} color="#FFFFFF" />
            <Text style={styles.phoneText}>55 2149 6475</Text>
          </TouchableOpacity>
          <Text style={styles.contactNote}>Solo servicio a domicilio</Text>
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
    paddingBottom: 40,
  },
  promoBanner: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
  },
  promoBannerImage: {
    width: '100%',
    height: 200,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  scheduleCard: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dayBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 100,
  },
  dayText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    textAlign: 'center',
  },
  hoursText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  vipBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 16,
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
  priceCard: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 20,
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
  menuCard: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  menuCategory: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FCD34D',
    marginBottom: 8,
  },
  menuItem: {
    fontSize: 15,
    color: '#FFFFFF',
    paddingVertical: 4,
  },
  referralCard: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#22C55E',
  },
  referralSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 16,
    textAlign: 'center',
  },
  referralItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2D2D3D',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
  },
  referralDrinks: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  referralDiscount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#22C55E',
  },
  referralNote: {
    fontSize: 12,
    color: '#22C55E',
    textAlign: 'center',
    marginTop: 12,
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
  socialButtons: {
    gap: 12,
  },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 14,
    borderRadius: 12,
  },
  whatsappBtn: {
    backgroundColor: '#25D366',
  },
  instagramBtn: {
    backgroundColor: '#E4405F',
  },
  facebookBtn: {
    backgroundColor: '#1877F2',
  },
  socialBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  contactSection: {
    alignItems: 'center',
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 24,
  },
  contactTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  phoneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#22C55E',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
  },
  phoneText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  contactNote: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 12,
  },
});
