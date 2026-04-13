import pytest
import requests
import os

@pytest.fixture(scope="session")
def base_url():
    """Get base URL from environment"""
    url = os.environ.get('EXPO_PUBLIC_BACKEND_URL')
    if not url:
        pytest.fail("EXPO_PUBLIC_BACKEND_URL environment variable not set")
    return url.rstrip('/')

@pytest.fixture(scope="session")
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session

@pytest.fixture(scope="session")
def admin_token(base_url, api_client):
    """Get admin token for authenticated requests"""
    # First ensure admin exists
    api_client.post(f"{base_url}/api/setup/admin")
    
    # Login as admin
    response = api_client.post(f"{base_url}/api/auth/login", json={
        "email": "admin@alucin.com",
        "password": "alucin2024"
    })
    
    if response.status_code != 200:
        pytest.fail(f"Admin login failed: {response.text}")
    
    return response.json()["access_token"]

@pytest.fixture(scope="session")
def test_client_token(base_url, api_client):
    """Get test client token"""
    # Try to login first
    response = api_client.post(f"{base_url}/api/auth/login", json={
        "email": "cliente@test.com",
        "password": "cliente123"
    })
    
    if response.status_code == 200:
        return response.json()["access_token"]
    
    # If login fails, register
    response = api_client.post(f"{base_url}/api/auth/register", json={
        "email": "cliente@test.com",
        "password": "cliente123",
        "name": "Cliente Test",
        "phone": "5551234567"
    })
    
    if response.status_code != 200:
        pytest.fail(f"Test client registration failed: {response.text}")
    
    return response.json()["access_token"]
