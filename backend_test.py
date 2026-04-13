#!/usr/bin/env python3
"""
Backend API Testing for Micheladas El ALUCIN
Tests all API endpoints as specified in the review request
"""

import requests
import json
import sys
from datetime import datetime

# Backend URL from frontend .env
BASE_URL = "https://play-store-installer.preview.emergentagent.com"
API_URL = f"{BASE_URL}/api"

# Test credentials from test_credentials.md
ADMIN_EMAIL = "admin@alucin.com"
ADMIN_PASSWORD = "alucin2024"
CLIENT_EMAIL = "cliente@test.com"
CLIENT_PASSWORD = "cliente123"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'

def print_test_header(test_name):
    print(f"\n{Colors.BLUE}{Colors.BOLD}=== {test_name} ==={Colors.ENDC}")

def print_success(message):
    print(f"{Colors.GREEN}✅ {message}{Colors.ENDC}")

def print_error(message):
    print(f"{Colors.RED}❌ {message}{Colors.ENDC}")

def print_warning(message):
    print(f"{Colors.YELLOW}⚠️  {message}{Colors.ENDC}")

def print_info(message):
    print(f"{Colors.BLUE}ℹ️  {message}{Colors.ENDC}")

def test_health_check():
    """Test GET /api/ - Health check endpoint"""
    print_test_header("Health Check")
    
    try:
        response = requests.get(f"{API_URL}/", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "message" in data and "version" in data:
                print_success(f"Health check passed: {data['message']} v{data['version']}")
                return True
            else:
                print_error("Health check response missing required fields")
                return False
        else:
            print_error(f"Health check failed with status {response.status_code}")
            return False
            
    except requests.exceptions.RequestException as e:
        print_error(f"Health check failed with error: {e}")
        return False

def test_admin_setup():
    """Test POST /api/setup/admin - Setup admin user"""
    print_test_header("Admin Setup")
    
    try:
        response = requests.post(f"{API_URL}/setup/admin", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Admin setup: {data['message']}")
            return True
        else:
            print_error(f"Admin setup failed with status {response.status_code}")
            return False
            
    except requests.exceptions.RequestException as e:
        print_error(f"Admin setup failed with error: {e}")
        return False

def test_admin_login():
    """Test POST /api/auth/login - Admin login"""
    print_test_header("Admin Login")
    
    try:
        login_data = {
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        }
        
        response = requests.post(f"{API_URL}/auth/login", json=login_data, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "access_token" in data and "user" in data:
                user = data["user"]
                if user["role"] == "admin":
                    print_success(f"Admin login successful for {user['email']}")
                    return data["access_token"]
                else:
                    print_error(f"User role is {user['role']}, expected 'admin'")
                    return None
            else:
                print_error("Login response missing required fields")
                return None
        else:
            print_error(f"Admin login failed with status {response.status_code}: {response.text}")
            return None
            
    except requests.exceptions.RequestException as e:
        print_error(f"Admin login failed with error: {e}")
        return None

def test_client_registration():
    """Test POST /api/auth/register - Client registration"""
    print_test_header("Client Registration")
    
    try:
        register_data = {
            "email": CLIENT_EMAIL,
            "password": CLIENT_PASSWORD,
            "name": "Cliente Test",
            "phone": "5551234567"
        }
        
        response = requests.post(f"{API_URL}/auth/register", json=register_data, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "access_token" in data and "user" in data:
                user = data["user"]
                print_success(f"Client registration successful for {user['email']}")
                return data["access_token"], user["id"]
            else:
                print_error("Registration response missing required fields")
                return None, None
        elif response.status_code == 400:
            # User might already exist
            print_warning("Client already registered, attempting login...")
            return test_client_login()
        else:
            print_error(f"Client registration failed with status {response.status_code}: {response.text}")
            return None, None
            
    except requests.exceptions.RequestException as e:
        print_error(f"Client registration failed with error: {e}")
        return None, None

def test_client_login():
    """Test POST /api/auth/login - Client login"""
    print_test_header("Client Login")
    
    try:
        login_data = {
            "email": CLIENT_EMAIL,
            "password": CLIENT_PASSWORD
        }
        
        response = requests.post(f"{API_URL}/auth/login", json=login_data, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "access_token" in data and "user" in data:
                user = data["user"]
                print_success(f"Client login successful for {user['email']}")
                return data["access_token"], user["id"]
            else:
                print_error("Login response missing required fields")
                return None, None
        else:
            print_error(f"Client login failed with status {response.status_code}: {response.text}")
            return None, None
            
    except requests.exceptions.RequestException as e:
        print_error(f"Client login failed with error: {e}")
        return None, None

def test_auth_me(token, expected_role):
    """Test GET /api/auth/me - Get current user info"""
    print_test_header(f"Auth Me ({expected_role})")
    
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(f"{API_URL}/auth/me", headers=headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "email" in data and "role" in data:
                if data["role"] == expected_role:
                    print_success(f"Auth me successful: {data['email']} ({data['role']})")
                    return True
                else:
                    print_error(f"Role mismatch: expected {expected_role}, got {data['role']}")
                    return False
            else:
                print_error("Auth me response missing required fields")
                return False
        else:
            print_error(f"Auth me failed with status {response.status_code}: {response.text}")
            return False
            
    except requests.exceptions.RequestException as e:
        print_error(f"Auth me failed with error: {e}")
        return False

def test_get_clients(admin_token):
    """Test GET /api/clients - List all clients (admin only)"""
    print_test_header("Get All Clients")
    
    try:
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(f"{API_URL}/clients", headers=headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                print_success(f"Get clients successful: {len(data)} clients found")
                return data
            else:
                print_error("Get clients response is not a list")
                return None
        else:
            print_error(f"Get clients failed with status {response.status_code}: {response.text}")
            return None
            
    except requests.exceptions.RequestException as e:
        print_error(f"Get clients failed with error: {e}")
        return None

def test_add_points(admin_token, client_id, point_type, expected_points):
    """Test POST /api/points/add - Add points to a client"""
    print_test_header(f"Add Points ({point_type})")
    
    try:
        headers = {"Authorization": f"Bearer {admin_token}"}
        points_data = {
            "user_id": client_id,
            "points": expected_points,  # This will be overridden by point_type logic
            "point_type": point_type,
            "description": f"Test {point_type} points"
        }
        
        response = requests.post(f"{API_URL}/points/add", json=points_data, headers=headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "success" in data and data["success"]:
                actual_points = expected_points if point_type not in ["compra", "historia"] else (3 if point_type == "compra" else 7)
                print_success(f"Add points successful: {actual_points} points added, new total: {data.get('new_total', 'unknown')}")
                return True
            else:
                print_error("Add points response indicates failure")
                return False
        else:
            print_error(f"Add points failed with status {response.status_code}: {response.text}")
            return False
            
    except requests.exceptions.RequestException as e:
        print_error(f"Add points failed with error: {e}")
        return False

def test_get_menu():
    """Test GET /api/menu - Get promotions and prices"""
    print_test_header("Get Menu")
    
    try:
        response = requests.get(f"{API_URL}/menu", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "promotions" in data and "points_info" in data:
                promotions = data["promotions"]
                points_info = data["points_info"]
                
                # Check if expected promotions exist
                if "azulitos_rojitos" in promotions and "mojitos" in promotions:
                    print_success("Menu retrieved successfully with all promotions")
                    print_info(f"Points info: compra={points_info.get('compra')}, historia={points_info.get('historia')}")
                    return True
                else:
                    print_error("Menu missing expected promotions")
                    return False
            else:
                print_error("Menu response missing required fields")
                return False
        else:
            print_error(f"Get menu failed with status {response.status_code}: {response.text}")
            return False
            
    except requests.exceptions.RequestException as e:
        print_error(f"Get menu failed with error: {e}")
        return False

def test_points_history(token, user_type):
    """Test GET /api/points/history - Get points history"""
    print_test_header(f"Points History ({user_type})")
    
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(f"{API_URL}/points/history", headers=headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                print_success(f"Points history retrieved: {len(data)} entries")
                return True
            else:
                print_error("Points history response is not a list")
                return False
        else:
            print_error(f"Points history failed with status {response.status_code}: {response.text}")
            return False
            
    except requests.exceptions.RequestException as e:
        print_error(f"Points history failed with error: {e}")
        return False

def run_all_tests():
    """Run all backend API tests"""
    print(f"{Colors.BOLD}🧪 Starting Micheladas El ALUCIN Backend API Tests{Colors.ENDC}")
    print(f"Testing against: {API_URL}")
    print(f"Timestamp: {datetime.now().isoformat()}")
    
    results = {
        "total": 0,
        "passed": 0,
        "failed": 0,
        "tests": []
    }
    
    def record_test(name, passed):
        results["total"] += 1
        if passed:
            results["passed"] += 1
        else:
            results["failed"] += 1
        results["tests"].append({"name": name, "passed": passed})
    
    # 1. Health Check
    health_ok = test_health_check()
    record_test("Health Check", health_ok)
    
    if not health_ok:
        print_error("Health check failed, skipping remaining tests")
        return results
    
    # 2. Admin Setup
    admin_setup_ok = test_admin_setup()
    record_test("Admin Setup", admin_setup_ok)
    
    # 3. Admin Login
    admin_token = test_admin_login()
    admin_login_ok = admin_token is not None
    record_test("Admin Login", admin_login_ok)
    
    if not admin_login_ok:
        print_error("Admin login failed, skipping admin-only tests")
        admin_token = None
    
    # 4. Client Registration/Login
    client_token, client_id = test_client_registration()
    if client_token is None:
        client_token, client_id = test_client_login()
    
    client_auth_ok = client_token is not None and client_id is not None
    record_test("Client Authentication", client_auth_ok)
    
    # 5. Auth Me tests
    if admin_token:
        admin_me_ok = test_auth_me(admin_token, "admin")
        record_test("Admin Auth Me", admin_me_ok)
    
    if client_token:
        client_me_ok = test_auth_me(client_token, "client")
        record_test("Client Auth Me", client_me_ok)
    
    # 6. Get Clients (admin only)
    if admin_token:
        clients = test_get_clients(admin_token)
        get_clients_ok = clients is not None
        record_test("Get Clients", get_clients_ok)
    
    # 7. Add Points tests (admin only)
    if admin_token and client_id:
        # Test compra points (+3)
        add_compra_ok = test_add_points(admin_token, client_id, "compra", 3)
        record_test("Add Compra Points", add_compra_ok)
        
        # Test historia points (+7)
        add_historia_ok = test_add_points(admin_token, client_id, "historia", 7)
        record_test("Add Historia Points", add_historia_ok)
    
    # 8. Menu test
    menu_ok = test_get_menu()
    record_test("Get Menu", menu_ok)
    
    # 9. Points History tests
    if admin_token:
        admin_history_ok = test_points_history(admin_token, "admin")
        record_test("Admin Points History", admin_history_ok)
    
    if client_token:
        client_history_ok = test_points_history(client_token, "client")
        record_test("Client Points History", client_history_ok)
    
    # Print summary
    print(f"\n{Colors.BOLD}📊 Test Summary{Colors.ENDC}")
    print(f"Total tests: {results['total']}")
    print(f"{Colors.GREEN}Passed: {results['passed']}{Colors.ENDC}")
    print(f"{Colors.RED}Failed: {results['failed']}{Colors.ENDC}")
    
    if results['failed'] > 0:
        print(f"\n{Colors.RED}Failed tests:{Colors.ENDC}")
        for test in results['tests']:
            if not test['passed']:
                print(f"  ❌ {test['name']}")
    
    success_rate = (results['passed'] / results['total']) * 100 if results['total'] > 0 else 0
    print(f"\nSuccess rate: {success_rate:.1f}%")
    
    return results

if __name__ == "__main__":
    try:
        results = run_all_tests()
        
        # Exit with error code if any tests failed
        if results['failed'] > 0:
            sys.exit(1)
        else:
            print(f"\n{Colors.GREEN}{Colors.BOLD}🎉 All tests passed!{Colors.ENDC}")
            sys.exit(0)
            
    except KeyboardInterrupt:
        print(f"\n{Colors.YELLOW}Tests interrupted by user{Colors.ENDC}")
        sys.exit(1)
    except Exception as e:
        print(f"\n{Colors.RED}Unexpected error: {e}{Colors.ENDC}")
        sys.exit(1)