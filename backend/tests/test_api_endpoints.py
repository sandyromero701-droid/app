"""Comprehensive API endpoint tests for Micheladas El ALUCIN"""
import pytest
import requests
import os

BASE_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL', '').rstrip('/')

class TestHealthAndSetup:
    """Test basic health and setup endpoints"""
    
    def test_root_endpoint(self, api_client):
        """Test root API endpoint"""
        response = api_client.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "Micheladas El ALUCIN" in data["message"]
    
    def test_admin_setup(self, api_client):
        """Test admin setup endpoint"""
        response = api_client.post(f"{BASE_URL}/api/setup/admin")
        assert response.status_code == 200
        data = response.json()
        assert "email" in data
        assert data["email"] == "admin@alucin.com"

class TestAuthEndpoints:
    """Test authentication endpoints"""
    
    def test_register_new_user(self, api_client):
        """Test user registration"""
        import uuid
        unique_email = f"test_{uuid.uuid4().hex[:8]}@test.com"
        
        response = api_client.post(f"{BASE_URL}/api/auth/register", json={
            "email": unique_email,
            "password": "testpass123",
            "name": "Test User",
            "phone": "5551234567"
        })
        assert response.status_code == 200
        
        data = response.json()
        assert "access_token" in data
        assert "user" in data
        assert data["user"]["email"] == unique_email
        assert data["user"]["name"] == "Test User"
        assert data["user"]["points"] == 0
        assert data["user"]["role"] == "client"
    
    def test_register_duplicate_email(self, api_client):
        """Test registration with duplicate email fails"""
        response = api_client.post(f"{BASE_URL}/api/auth/register", json={
            "email": "admin@alucin.com",
            "password": "testpass123",
            "name": "Test User",
            "phone": "5551234567"
        })
        assert response.status_code == 400
        assert "ya está registrado" in response.json()["detail"]
    
    def test_login_admin(self, api_client):
        """Test admin login"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": "admin@alucin.com",
            "password": "alucin2024"
        })
        assert response.status_code == 200
        
        data = response.json()
        assert "access_token" in data
        assert "user" in data
        assert data["user"]["role"] == "admin"
    
    def test_login_invalid_credentials(self, api_client):
        """Test login with invalid credentials"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": "admin@alucin.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401
    
    def test_get_current_user(self, api_client, test_client_token):
        """Test getting current user info"""
        response = api_client.get(
            f"{BASE_URL}/api/auth/me",
            headers={"Authorization": f"Bearer {test_client_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert "email" in data
        assert "name" in data
        assert "points" in data

class TestMenuEndpoint:
    """Test menu endpoint"""
    
    def test_get_menu(self, api_client):
        """Test menu endpoint returns correct data"""
        response = api_client.get(f"{BASE_URL}/api/menu")
        assert response.status_code == 200
        
        data = response.json()
        assert "promotions" in data
        assert "points_info" in data
        
        # Check Azulitos/Rojitos prices
        assert "azulitos_rojitos" in data["promotions"]
        azulitos = data["promotions"]["azulitos_rojitos"]
        assert len(azulitos) == 4
        assert azulitos[0] == {"quantity": 2, "price": 160}
        assert azulitos[1] == {"quantity": 3, "price": 230}
        assert azulitos[2] == {"quantity": 4, "price": 300}
        assert azulitos[3] == {"quantity": 5, "price": 360}
        
        # Check Mojitos prices
        assert "mojitos" in data["promotions"]
        mojitos = data["promotions"]["mojitos"]
        assert len(mojitos) == 4
        assert mojitos[0] == {"quantity": 2, "price": 170}
        assert mojitos[1] == {"quantity": 3, "price": 245}
        assert mojitos[2] == {"quantity": 4, "price": 330}
        assert mojitos[3] == {"quantity": 5, "price": 410}
        
        # Check points info
        assert data["points_info"]["compra"] == 3
        assert data["points_info"]["historia"] == 7
        assert data["points_info"]["reward_threshold"] == 50

class TestClientEndpoints:
    """Test client management endpoints"""
    
    def test_get_all_clients_as_admin(self, api_client, admin_token):
        """Test getting all clients as admin"""
        response = api_client.get(
            f"{BASE_URL}/api/clients",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
        # Should have at least the test client
        assert len(data) >= 1
    
    def test_get_clients_as_non_admin_fails(self, api_client, test_client_token):
        """Test that non-admin cannot get client list"""
        response = api_client.get(
            f"{BASE_URL}/api/clients",
            headers={"Authorization": f"Bearer {test_client_token}"}
        )
        assert response.status_code == 403
    
    def test_search_clients(self, api_client, admin_token):
        """Test client search"""
        response = api_client.get(
            f"{BASE_URL}/api/clients/search?q=test",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)

class TestPointsEndpoints:
    """Test points management endpoints"""
    
    def test_add_compra_points(self, api_client, admin_token):
        """Test adding compra points"""
        # First get a client
        clients_response = api_client.get(
            f"{BASE_URL}/api/clients",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        clients = clients_response.json()
        assert len(clients) > 0
        
        client_id = clients[0]["id"]
        initial_points = clients[0]["points"]
        
        # Add compra points
        response = api_client.post(
            f"{BASE_URL}/api/points/add",
            json={
                "user_id": client_id,
                "points": 3,
                "point_type": "compra"
            },
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] is True
        assert data["new_total"] == initial_points + 3
        assert "Se agregaron 3 puntos" in data["message"]
    
    def test_add_historia_points(self, api_client, admin_token):
        """Test adding historia points"""
        clients_response = api_client.get(
            f"{BASE_URL}/api/clients",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        clients = clients_response.json()
        client_id = clients[0]["id"]
        initial_points = clients[0]["points"]
        
        response = api_client.post(
            f"{BASE_URL}/api/points/add",
            json={
                "user_id": client_id,
                "points": 7,
                "point_type": "historia"
            },
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["success"] is True
        assert data["new_total"] == initial_points + 7
    
    def test_add_points_as_non_admin_fails(self, api_client, test_client_token):
        """Test that non-admin cannot add points"""
        response = api_client.post(
            f"{BASE_URL}/api/points/add",
            json={
                "user_id": "some-id",
                "points": 3,
                "point_type": "compra"
            },
            headers={"Authorization": f"Bearer {test_client_token}"}
        )
        assert response.status_code == 403
    
    def test_get_points_history(self, api_client, test_client_token):
        """Test getting points history"""
        response = api_client.get(
            f"{BASE_URL}/api/points/history",
            headers={"Authorization": f"Bearer {test_client_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)

class TestRewardsEndpoints:
    """Test rewards endpoints"""
    
    def test_redeem_reward_insufficient_points(self, api_client, admin_token):
        """Test redeeming reward with insufficient points"""
        # Get a client with less than 50 points
        clients_response = api_client.get(
            f"{BASE_URL}/api/clients",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        clients = clients_response.json()
        
        # Find client with < 50 points
        client_with_low_points = None
        for client in clients:
            if client["points"] < 50:
                client_with_low_points = client
                break
        
        if client_with_low_points:
            response = api_client.post(
                f"{BASE_URL}/api/rewards/redeem",
                json={"user_id": client_with_low_points["id"]},
                headers={"Authorization": f"Bearer {admin_token}"}
            )
            assert response.status_code == 400
            assert "insuficientes" in response.json()["detail"]
    
    def test_get_rewards_history(self, api_client, test_client_token):
        """Test getting rewards history"""
        response = api_client.get(
            f"{BASE_URL}/api/rewards/history",
            headers={"Authorization": f"Bearer {test_client_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
