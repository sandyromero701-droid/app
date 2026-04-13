import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

export default function Welcome() {
  const router = useRouter();
  const { user, token } = useAuthStore();

  useEffect(() => {
    if (token && user) {
      router.replace('/home');
    }
  }, [token, user]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoContainer}>
          <Image
            source={{ uri: 'https://customer-assets.emergentagent.com/job_play-store-installer/artifacts/w6l1dij8_bb778164-2c31-4480-b4ad-7b852b4a4c11.png' }}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>Micheladas</Text>
          <Text style={styles.subtitle}>EL ALUCIN</Text>
          <Text style={styles.tagline}>Acumula puntos y gana bebidas GRATIS</Text>

          <View style={styles.pointsInfo}>
            <View style={styles.pointItem}>
              <Ionicons name="cart" size={24} color="#FCD34D" />
              <Text style={styles.pointText}>Compra = +3 pts</Text>
            </View>
            <View style={styles.pointItem}>
              <Ionicons name="camera" size={24} color="#FCD34D" />
              <Text style={styles.pointText}>Historia = +7 pts</Text>
            </View>
            <View style={styles.pointItem}>
              <Ionicons name="gift" size={24} color="#22C55E" />
              <Text style={styles.pointText}>50 pts = Bebida GRATIS</Text>
            </View>
          </View>
        </View>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            testID="login-button"
            style={styles.loginButton}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.loginButtonText}>Iniciar Sesión</Text>
          </TouchableOpacity>

          <TouchableOpacity
            testID="register-button"
            style={styles.registerButton}
            onPress={() => router.push('/register')}
          >
            <Text style={styles.registerButtonText}>Crear Cuenta</Text>
          </TouchableOpacity>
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
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  logo: {
    width: width * 0.45,
    height: 120,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 300,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#22C55E',
    textAlign: 'center',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 24,
  },
  pointsInfo: {
    gap: 10,
  },
  pointItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#1E1E2E',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  pointText: {
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  buttonsContainer: {
    gap: 12,
    paddingTop: 20,
  },
  loginButton: {
    backgroundColor: '#9333EA',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  registerButton: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#9333EA',
  },
  registerButtonText: {
    color: '#9333EA',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
