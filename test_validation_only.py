#!/usr/bin/env python3
"""
Focused test for input validation and NoSQL injection protection
"""

import requests
import json
import os
import random

BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://nextshop-pro-6.preview.emergentagent.com')
API_URL = f"{BASE_URL}/api"

print("="*80)
print("FOCUSED TEST: INPUT VALIDATION & NOSQL INJECTION")
print("="*80)

# Test 1: Invalid email format
print("\n[Test 1] Invalid email format")
try:
    r = requests.post(f"{API_URL}/auth/register",
                     json={"email": "notanemail", "password": "secret1"},
                     timeout=5)
    data = r.json() if r.status_code == 400 else {}
    print(f"Status: {r.status_code}")
    print(f"Response: {data}")
    print(f"✅ PASS" if (r.status_code == 400 and "valid email" in data.get('error', '').lower()) else "❌ FAIL")
except Exception as e:
    print(f"❌ FAIL: {e}")

# Test 2: Password too short
print("\n[Test 2] Password too short (< 6 characters)")
try:
    r = requests.post(f"{API_URL}/auth/register",
                     json={"email": "foo@bar.com", "password": "12"},
                     timeout=5)
    data = r.json() if r.status_code == 400 else {}
    print(f"Status: {r.status_code}")
    print(f"Response: {data}")
    print(f"✅ PASS" if (r.status_code == 400 and "6 characters" in data.get('error', '').lower()) else "❌ FAIL")
except Exception as e:
    print(f"❌ FAIL: {e}")

# Test 3: Valid registration
print("\n[Test 3] Valid registration with correct defaults")
try:
    email = f"newuser+{random.randint(10000,99999)}@aurora.shop"
    r = requests.post(f"{API_URL}/auth/register",
                     json={"email": email, "password": "secret123", "name": "Test User"},
                     timeout=5)
    data = r.json() if r.status_code == 200 else {}
    user = data.get('user', {})
    print(f"Status: {r.status_code}")
    print(f"User: {user}")
    checks = {
        'status_200': r.status_code == 200,
        'has_token': 'token' in data,
        'status_active': user.get('status') == 'active',
        'wallet_balance_100': user.get('walletBalance') == 100,
        'role_customer': user.get('role') == 'customer'
    }
    print(f"Checks: {checks}")
    print(f"✅ PASS" if all(checks.values()) else "❌ FAIL")
except Exception as e:
    print(f"❌ FAIL: {e}")

# Test 4: NoSQL injection with $ne operator
print("\n[Test 4] NoSQL injection via $ne operator in login")
try:
    r = requests.post(f"{API_URL}/auth/login",
                     json={"email": {"$ne": None}, "password": {"$ne": None}},
                     timeout=5)
    data = r.json() if r.status_code in [400, 401] else {}
    print(f"Status: {r.status_code}")
    print(f"Response: {data}")
    print(f"Token present: {'token' in data}")
    # Should return 400 or 401, NOT 200 with a valid token
    print(f"✅ PASS" if (r.status_code in [400, 401] and 'token' not in data) else "❌ FAIL")
except Exception as e:
    print(f"❌ FAIL: {e}")

# Test 5: NoSQL injection with nested $ keys in register
print("\n[Test 5] NoSQL injection via nested $ keys in register")
try:
    email = f"test+{random.randint(10000,99999)}@test.com"
    r = requests.post(f"{API_URL}/auth/register",
                     json={
                         "email": email,
                         "password": "test123",
                         "name": "Test",
                         "$set": {"role": "admin"},
                         "extra": {"$ne": "malicious"}
                     },
                     timeout=5)
    
    if r.status_code == 200:
        data = r.json()
        user = data.get('user', {})
        role = user.get('role')
        print(f"Status: {r.status_code}")
        print(f"User role: {role}")
        # Should be customer, not admin ($ keys should be stripped)
        print(f"✅ PASS" if role == 'customer' else f"❌ FAIL - Role is {role}, should be 'customer'")
    else:
        print(f"Status: {r.status_code}")
        print(f"✅ PASS - Request rejected")
except Exception as e:
    print(f"❌ FAIL: {e}")

# Test 6: Case-insensitive login
print("\n[Test 6] Login with case-insensitive email")
try:
    r = requests.post(f"{API_URL}/auth/login",
                     json={"email": "ADMIN@AURORA.SHOP", "password": "admin123"},
                     timeout=5)
    data = r.json() if r.status_code == 200 else {}
    print(f"Status: {r.status_code}")
    print(f"Role: {data.get('user', {}).get('role', 'N/A')}")
    print(f"✅ PASS" if (r.status_code == 200 and data.get('user', {}).get('role') == 'admin') else "❌ FAIL")
except Exception as e:
    print(f"❌ FAIL: {e}")

print("\n" + "="*80)
print("TEST COMPLETE")
print("="*80)
