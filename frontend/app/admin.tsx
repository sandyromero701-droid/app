import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface Client {
  id: string;
  email: string;
  name: string;
  phone: string;
  points: number;
  is_vip: boolean;
}

export default function Admin() {
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (user?.role !== 'admin') {
      router.replace('/home');
    }
  }, [user]);

  const searchClients = async () => {
    if (!searchQuery.trim()) {
      Alert.alert('Error', 'Ingresa un término de búsqueda');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        `${API_URL}/api/clients/search?q=${encodeURIComponent(searchQuery)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setClients(response.data);
      if (response.data.length === 0) {
        Alert.alert('Info', 'No se encontraron clientes');
      }
    } catch (error) {
      console.error('Search error:', error);
      Alert.alert('Error', 'Error al buscar clientes');
    } finally {
      setLoading(false);
    }
  };

  const loadAllClients = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/clients`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setClients(response.data);
    } catch (error) {
      console.error('Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllClients();
  }, []);

  const addPoints = async (pointType: 'compra' | 'historia') => {
    if (!selectedClient) return;

    setActionLoading(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/points/add`,
        {
          user_id: selectedClient.id,
          points: pointType === 'compra' ? 3 : 7,
          point_type: pointType,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert(
        'Éxito',
        response.data.message + `\nTotal: ${response.data.new_total} puntos`
      );

      // Update local state
      setSelectedClient({
        ...selectedClient,
        points: response.data.new_total,
        is_vip: response.data.is_vip,
      });

      // Refresh client list
      loadAllClients();
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.detail || 'Error al agregar puntos'
      );
    } finally {
      setActionLoading(false);
    }
  };

  const redeemReward = async () => {
    if (!selectedClient) return;

    if (selectedClient.points < 50) {
      Alert.alert(
        'Puntos insuficientes',
        `El cliente tiene ${selectedClient.points} puntos. Necesita 50 para canjear.`
      );
      return;
    }

    Alert.alert(
      'Confirmar canje',
      `¿Canjear bebida GRATIS para ${selectedClient.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            setActionLoading(true);
            try {
              const response = await axios.post(
                `${API_URL}/api/rewards/redeem`,
                { user_id: selectedClient.id },
                { headers: { Authorization: `Bearer ${token}` } }
              );

              Alert.alert('Éxito', response.data.message);

              setSelectedClient({
                ...selectedClient,
                points: response.data.new_points,
              });

              loadAllClients();
            } catch (error: any) {
              Alert.alert(
                'Error',
                error.response?.data?.detail || 'Error al canjear'
              );
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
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
        <Text style={styles.title}>Panel de Admin</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por nombre, correo o teléfono"
            placeholderTextColor="#6B7280"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={searchClients}
          />
          <TouchableOpacity onPress={searchClients}>
            <Ionicons name="arrow-forward-circle" size={28} color="#9333EA" />
          </TouchableOpacity>
        </View>

        {/* Selected Client Actions */}
        {selectedClient && (
          <View style={styles.selectedClientCard}>
            <View style={styles.selectedHeader}>
              <View>
                <Text style={styles.selectedName}>{selectedClient.name}</Text>
                <Text style={styles.selectedInfo}>{selectedClient.phone}</Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedClient(null)}>
                <Ionicons name="close-circle" size={28} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.selectedPoints}>
              <Ionicons name="star" size={24} color="#FCD34D" />
              <Text style={styles.pointsNumber}>{selectedClient.points}</Text>
              <Text style={styles.pointsLabel}>puntos</Text>
              {selectedClient.is_vip && (
                <View style={styles.vipBadge}>
                  <Text style={styles.vipText}>VIP</Text>
                </View>
              )}
            </View>

            <View style={styles.actionsRow}>
              <TouchableOpacity
                testID="add-compra-button"
                style={[styles.actionBtn, styles.compraBtn]}
                onPress={() => addPoints('compra')}
                disabled={actionLoading}
              >
                <Ionicons name="cart" size={24} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>+3 Compra</Text>
              </TouchableOpacity>

              <TouchableOpacity
                testID="add-historia-button"
                style={[styles.actionBtn, styles.historiaBtn]}
                onPress={() => addPoints('historia')}
                disabled={actionLoading}
              >
                <Ionicons name="camera" size={24} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>+7 Historia</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.redeemBtn,
                selectedClient.points < 50 && styles.redeemBtnDisabled,
              ]}
              onPress={redeemReward}
              disabled={actionLoading || selectedClient.points < 50}
            >
              {actionLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="gift" size={24} color="#FFFFFF" />
                  <Text style={styles.redeemBtnText}>
                    Canjear Bebida GRATIS (-50 pts)
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Client List */}
        <Text style={styles.sectionTitle}>Clientes Registrados</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#9333EA" style={styles.loader} />
        ) : (
          clients.map((client) => (
            <TouchableOpacity
              key={client.id}
              style={[
                styles.clientCard,
                selectedClient?.id === client.id && styles.clientCardSelected,
              ]}
              onPress={() => setSelectedClient(client)}
            >
              <View style={styles.clientInfo}>
                <Text style={styles.clientName}>{client.name}</Text>
                <Text style={styles.clientPhone}>{client.phone}</Text>
              </View>
              <View style={styles.clientPoints}>
                <Text style={styles.clientPointsNumber}>{client.points}</Text>
                <Text style={styles.clientPointsLabel}>pts</Text>
                {client.is_vip && (
                  <Ionicons name="star" size={16} color="#FCD34D" />
                )}
              </View>
            </TouchableOpacity>
          ))
        )}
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E2E',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    marginLeft: 12,
  },
  selectedClientCard: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#9333EA',
  },
  selectedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  selectedName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  selectedInfo: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 2,
  },
  selectedPoints: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 8,
  },
  pointsNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FCD34D',
  },
  pointsLabel: {
    fontSize: 18,
    color: '#9CA3AF',
  },
  vipBadge: {
    backgroundColor: '#FCD34D',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  vipText: {
    color: '#0F0F1A',
    fontWeight: 'bold',
    fontSize: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  compraBtn: {
    backgroundColor: '#9333EA',
  },
  historiaBtn: {
    backgroundColor: '#EC4899',
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  redeemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#22C55E',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 12,
  },
  redeemBtnDisabled: {
    backgroundColor: '#374151',
  },
  redeemBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  loader: {
    marginVertical: 40,
  },
  clientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E1E2E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  clientCardSelected: {
    borderWidth: 2,
    borderColor: '#9333EA',
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  clientPhone: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  clientPoints: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  clientPointsNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FCD34D',
  },
  clientPointsLabel: {
    fontSize: 14,
    color: '#9CA3AF',
  },
});
