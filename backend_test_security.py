#!/usr/bin/env python3
"""
Aurora E-commerce Backend Security & Shipping Features Test Suite
Tests security middleware (rate limiting, input validation, NoSQL injection, headers)
and shipping label/packing slip endpoints
"""

import requests
import json
import os
import time
import random
from datetime import datetime

# Base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://nextshop-pro-6.preview.emergentagent.com')
API_URL = f"{BASE_URL}/api"

# Test results tracking
test_results = []
test_count = 0
pass_count = 0
fail_count = 0

def log_test(name, passed, details=""):
    global test_count, pass_count, fail_count, test_results
    test_count += 1
    if passed:
        pass_count += 1
        status = "✅ PASS"
    else:
        fail_count += 1
        status = "❌ FAIL"
    
    result = f"{status} | Test {test_count}: {name}"
    if details:
        result += f"\n    Details: {details}"
    print(result)
    test_results.append({"name": name, "passed": passed, "details": details})

def test_rate_limiting():
    """Test rate limiting on auth, write, and default buckets"""
    print("\n" + "="*80)
    print("A. SECURITY MIDDLEWARE - RATE LIMITING")
    print("="*80)
    
    # Test 1: Auth bucket rate limiting (15 req/min)
    print("\n[Test 1] Auth bucket rate limiting (15 req/min on /api/auth/*)")
    try:
        # Rapid-fire 20 POST /api/auth/login with wrong credentials
        responses = []
        for i in range(20):
            r = requests.post(f"{API_URL}/auth/login", 
                            json={"email": f"fake{i}@test.com", "password": "wrongpass"},
                            timeout=5)
            responses.append(r)
            time.sleep(0.1)  # Small delay to avoid network issues
        
        # Count 429 responses
        rate_limited = [r for r in responses if r.status_code == 429]
        success_or_401 = [r for r in responses if r.status_code in [200, 401, 400]]
        
        # After 15 requests, we should start getting 429s
        passed = len(rate_limited) > 0 and len(success_or_401) <= 15
        
        # Check for Retry-After header in 429 responses
        has_retry_after = any('Retry-After' in r.headers for r in rate_limited)
        
        log_test("Auth bucket rate limiting triggers 429 after 15 requests", passed,
                f"Total requests: 20, Rate limited (429): {len(rate_limited)}, Success/401: {len(success_or_401)}, Retry-After header: {has_retry_after}")
        
        if rate_limited:
            sample_429 = rate_limited[0]
            log_test("Rate limit response includes Retry-After header", has_retry_after,
                    f"Retry-After: {sample_429.headers.get('Retry-After', 'NOT FOUND')}")
    except Exception as e:
        log_test("Auth bucket rate limiting triggers 429 after 15 requests", False, str(e))
        log_test("Rate limit response includes Retry-After header", False, str(e))
    
    # Wait a bit before next test
    print("\n[Waiting 3 seconds before next test...]")
    time.sleep(3)
    
    # Test 2: Default bucket (GET requests) should allow more (120 req/min)
    print("\n[Test 2] Default bucket allows more requests (120 req/min for GET)")
    try:
        # Try 20 GET /api/products requests - should all succeed
        responses = []
        for i in range(20):
            r = requests.get(f"{API_URL}/products?limit=1", timeout=5)
            responses.append(r)
            time.sleep(0.05)
        
        success = [r for r in responses if r.status_code == 200]
        rate_limited = [r for r in responses if r.status_code == 429]
        
        # All 20 should succeed (well under 120 limit)
        passed = len(success) == 20 and len(rate_limited) == 0
        
        log_test("Default bucket allows 20 GET requests without rate limiting", passed,
                f"Success (200): {len(success)}, Rate limited (429): {len(rate_limited)}")
    except Exception as e:
        log_test("Default bucket allows 20 GET requests without rate limiting", False, str(e))

def test_input_validation():
    """Test input validation on /api/auth/register"""
    print("\n" + "="*80)
    print("B. SECURITY MIDDLEWARE - INPUT VALIDATION")
    print("="*80)
    
    # Test 1: Invalid email format
    print("\n[Test 1] Invalid email format returns 400")
    try:
        r = requests.post(f"{API_URL}/auth/register",
                         json={"email": "notanemail", "password": "secret1"},
                         timeout=5)
        data = r.json() if r.status_code == 400 else {}
        passed = r.status_code == 400 and "valid email" in data.get('error', '').lower()
        log_test("Invalid email returns 400 with 'valid email' error", passed,
                f"Status: {r.status_code}, Error: {data.get('error', 'N/A')}")
    except Exception as e:
        log_test("Invalid email returns 400 with 'valid email' error", False, str(e))
    
    # Test 2: Password too short (< 6 characters)
    print("\n[Test 2] Password too short returns 400")
    try:
        r = requests.post(f"{API_URL}/auth/register",
                         json={"email": "foo@bar.com", "password": "12"},
                         timeout=5)
        data = r.json() if r.status_code == 400 else {}
        passed = r.status_code == 400 and "6 characters" in data.get('error', '').lower()
        log_test("Short password returns 400 with '6 characters' error", passed,
                f"Status: {r.status_code}, Error: {data.get('error', 'N/A')}")
    except Exception as e:
        log_test("Short password returns 400 with '6 characters' error", False, str(e))
    
    # Test 3: Valid registration with proper defaults
    print("\n[Test 3] Valid registration creates user with correct defaults")
    try:
        email = f"newuser+{random.randint(1000,9999)}@aurora.shop"
        r = requests.post(f"{API_URL}/auth/register",
                         json={"email": email, "password": "secret123", "name": "Test User"},
                         timeout=5)
        data = r.json() if r.status_code == 200 else {}
        user = data.get('user', {})
        
        checks = {
            'status_200': r.status_code == 200,
            'has_token': 'token' in data,
            'has_user': 'user' in data,
            'status_active': user.get('status') == 'active',
            'wallet_balance_100': user.get('walletBalance') == 100,
            'role_customer': user.get('role') == 'customer'
        }
        
        passed = all(checks.values())
        log_test("Valid registration creates user with status=active, walletBalance=100, role=customer", passed,
                f"Checks: {checks}")
    except Exception as e:
        log_test("Valid registration creates user with status=active, walletBalance=100, role=customer", False, str(e))

def test_nosql_injection():
    """Test NoSQL injection protection"""
    print("\n" + "="*80)
    print("C. SECURITY MIDDLEWARE - NOSQL INJECTION PROTECTION")
    print("="*80)
    
    # Test 1: Login with $ne operator injection
    print("\n[Test 1] NoSQL injection via $ne operator in login")
    try:
        r = requests.post(f"{API_URL}/auth/login",
                         json={"email": {"$ne": None}, "password": {"$ne": None}},
                         timeout=5)
        data = r.json() if r.status_code in [400, 401] else {}
        
        # Should return 400 (invalid email) or 401 (not authenticate anyone)
        # Should NOT return 200 with a valid user
        passed = r.status_code in [400, 401] and 'token' not in data
        
        log_test("NoSQL injection with $ne operator blocked", passed,
                f"Status: {r.status_code}, Error: {data.get('error', 'N/A')}, Token present: {'token' in data}")
    except Exception as e:
        log_test("NoSQL injection with $ne operator blocked", False, str(e))
    
    # Test 2: Register with nested $ keys
    print("\n[Test 2] NoSQL injection via nested $ keys in register")
    try:
        email = f"test+{random.randint(1000,9999)}@test.com"
        r = requests.post(f"{API_URL}/auth/register",
                         json={
                             "email": email,
                             "password": "test123",
                             "name": "Test",
                             "$set": {"role": "admin"},
                             "extra": {"$ne": "malicious"}
                         },
                         timeout=5)
        
        # If it succeeds, check that the user is NOT admin ($ keys should be stripped)
        if r.status_code == 200:
            data = r.json()
            user = data.get('user', {})
            passed = user.get('role') == 'customer'  # Should be customer, not admin
            log_test("Nested $ keys stripped by sanitize()", passed,
                    f"User role: {user.get('role', 'N/A')} (should be 'customer', not 'admin')")
        else:
            # If it fails, that's also acceptable (validation caught it)
            log_test("Nested $ keys stripped by sanitize()", True,
                    f"Request rejected with status {r.status_code}")
    except Exception as e:
        log_test("Nested $ keys stripped by sanitize()", False, str(e))

def test_security_headers():
    """Test security headers on API responses"""
    print("\n" + "="*80)
    print("D. SECURITY MIDDLEWARE - SECURITY HEADERS")
    print("="*80)
    
    print("\n[Test] Security headers on GET /api/products")
    try:
        r = requests.get(f"{API_URL}/products?limit=1", timeout=5)
        
        headers_check = {
            'X-Content-Type-Options': r.headers.get('X-Content-Type-Options') == 'nosniff',
            'X-XSS-Protection': r.headers.get('X-XSS-Protection') == '1; mode=block',
            'Referrer-Policy': r.headers.get('Referrer-Policy') == 'strict-origin-when-cross-origin',
            'Access-Control-Allow-Origin': 'Access-Control-Allow-Origin' in r.headers  # CORS still present
        }
        
        passed = all(headers_check.values())
        
        log_test("Security headers present on API response", passed,
                f"Headers: X-Content-Type-Options={r.headers.get('X-Content-Type-Options')}, "
                f"X-XSS-Protection={r.headers.get('X-XSS-Protection')}, "
                f"Referrer-Policy={r.headers.get('Referrer-Policy')}, "
                f"CORS={r.headers.get('Access-Control-Allow-Origin')}")
    except Exception as e:
        log_test("Security headers present on API response", False, str(e))

def test_order_label_and_packing_slip():
    """Test shipping label and packing slip endpoints"""
    print("\n" + "="*80)
    print("E. ORDER LABEL & PACKING SLIP")
    print("="*80)
    
    # First, create a test order
    print("\n[Setup] Creating test order...")
    order_id = None
    order_number = None
    try:
        # Get a product first
        r = requests.get(f"{API_URL}/products?limit=1", timeout=5)
        products = r.json() if r.status_code == 200 else []
        if not products:
            log_test("Setup: Get product for order", False, "No products available")
            return
        
        product = products[0]
        
        # Create order
        order_data = {
            "items": [
                {
                    "id": product['id'],
                    "name": product['name'],
                    "price": product['price'],
                    "quantity": 2,
                    "category": product.get('category', 'test')
                }
            ],
            "customer": {
                "name": "John Doe",
                "email": "john@test.com",
                "phone": "+1234567890"
            },
            "address": {
                "line1": "123 Test Street",
                "line2": "Apt 4B",
                "city": "Mumbai",
                "state": "Maharashtra",
                "zip": "400001",
                "country": "India"
            },
            "paymentMethod": "card"
        }
        
        r = requests.post(f"{API_URL}/orders", json=order_data, timeout=10)
        if r.status_code == 200:
            order = r.json()
            order_id = order.get('id')
            order_number = order.get('orderNumber')
            log_test("Setup: Create test order", True, f"Order ID: {order_id}, Order Number: {order_number}")
        else:
            log_test("Setup: Create test order", False, f"Status: {r.status_code}")
            return
    except Exception as e:
        log_test("Setup: Create test order", False, str(e))
        return
    
    # Test 1: GET /api/orders/{id}/label
    print("\n[Test 1] GET /api/orders/{id}/label returns shipping label HTML")
    try:
        r = requests.get(f"{API_URL}/orders/{order_id}/label", timeout=10)
        
        checks = {
            'status_200': r.status_code == 200,
            'content_type_html': 'text/html' in r.headers.get('Content-Type', ''),
            'has_order_number': order_number in r.text if r.status_code == 200 else False,
            'has_customer_name': 'John Doe' in r.text if r.status_code == 200 else False,
            'has_address': '123 Test Street' in r.text if r.status_code == 200 else False,
            'has_city_zip': 'Mumbai' in r.text and '400001' in r.text if r.status_code == 200 else False,
            'has_svg_barcode': '<svg' in r.text and '<rect' in r.text if r.status_code == 200 else False,
            'has_qr_code': 'api.qrserver.com' in r.text if r.status_code == 200 else False,
            'has_item_name': product['name'][:20] in r.text if r.status_code == 200 else False
        }
        
        passed = all(checks.values())
        
        log_test("Shipping label HTML contains all required elements", passed,
                f"Checks: {checks}")
    except Exception as e:
        log_test("Shipping label HTML contains all required elements", False, str(e))
    
    # Test 2: GET /api/orders/{orderNumber}/label (works with orderNumber too)
    print("\n[Test 2] GET /api/orders/{orderNumber}/label works with orderNumber")
    try:
        r = requests.get(f"{API_URL}/orders/{order_number}/label", timeout=10)
        
        passed = r.status_code == 200 and 'text/html' in r.headers.get('Content-Type', '')
        
        log_test("Shipping label works with orderNumber lookup", passed,
                f"Status: {r.status_code}, Content-Type: {r.headers.get('Content-Type')}")
    except Exception as e:
        log_test("Shipping label works with orderNumber lookup", False, str(e))
    
    # Test 3: GET /api/orders/nonexistent/label returns 404
    print("\n[Test 3] GET /api/orders/nonexistent/label returns 404")
    try:
        r = requests.get(f"{API_URL}/orders/nonexistent-order-id/label", timeout=10)
        
        passed = r.status_code == 404 and 'Not found' in r.text
        
        log_test("Non-existent order returns 404 with 'Not found'", passed,
                f"Status: {r.status_code}, Body: {r.text[:50]}")
    except Exception as e:
        log_test("Non-existent order returns 404 with 'Not found'", False, str(e))
    
    # Test 4: GET /api/orders/{id}/packing-slip
    print("\n[Test 4] GET /api/orders/{id}/packing-slip returns packing slip HTML")
    try:
        r = requests.get(f"{API_URL}/orders/{order_id}/packing-slip", timeout=10)
        
        checks = {
            'status_200': r.status_code == 200,
            'content_type_html': 'text/html' in r.headers.get('Content-Type', ''),
            'has_packing_slip_title': 'Packing Slip' in r.text if r.status_code == 200 else False,
            'has_order_number': order_number in r.text if r.status_code == 200 else False,
            'has_checkboxes': 'class="checkbox"' in r.text if r.status_code == 200 else False,
            'has_item_name': product['name'] in r.text if r.status_code == 200 else False,
            'has_quantity': '×2' in r.text if r.status_code == 200 else False,
            'has_packed_by': 'Packed by' in r.text if r.status_code == 200 else False,
            'has_date_line': 'Date:' in r.text if r.status_code == 200 else False
        }
        
        passed = all(checks.values())
        
        log_test("Packing slip HTML contains all required elements", passed,
                f"Checks: {checks}")
    except Exception as e:
        log_test("Packing slip HTML contains all required elements", False, str(e))

def test_regression_sanity():
    """Quick regression tests for existing endpoints"""
    print("\n" + "="*80)
    print("F. REGRESSION SANITY CHECKS")
    print("="*80)
    
    # Test 1: GET /api/products with category filter
    print("\n[Test 1] GET /api/products?category=footwear")
    try:
        r = requests.get(f"{API_URL}/products?category=footwear", timeout=10)
        products = r.json() if r.status_code == 200 else []
        
        # Check if we get footwear products (runner-sneakers, classic-sneakers)
        has_runner = any('runner' in p.get('slug', '').lower() for p in products)
        has_sneakers = any('sneaker' in p.get('name', '').lower() for p in products)
        
        passed = r.status_code == 200 and len(products) > 0 and (has_runner or has_sneakers)
        
        log_test("Products filter by category=footwear works", passed,
                f"Status: {r.status_code}, Count: {len(products)}, Has footwear: {has_runner or has_sneakers}")
    except Exception as e:
        log_test("Products filter by category=footwear works", False, str(e))
    
    # Test 2: GET /api/products/{slug} returns reviewList
    print("\n[Test 2] GET /api/products/runner-sneakers returns reviewList[]")
    try:
        r = requests.get(f"{API_URL}/products/runner-sneakers", timeout=10)
        product = r.json() if r.status_code == 200 else {}
        
        has_review_list = 'reviewList' in product
        has_fbt = 'frequentlyBoughtTogether' in product
        
        passed = r.status_code == 200 and has_review_list and has_fbt
        
        log_test("Product detail includes reviewList[] and frequentlyBoughtTogether[]", passed,
                f"Status: {r.status_code}, reviewList: {has_review_list}, FBT: {has_fbt}")
    except Exception as e:
        log_test("Product detail includes reviewList[] and frequentlyBoughtTogether[]", False, str(e))
    
    # Test 3: GET /api/attribute-schemas/category/fashion
    print("\n[Test 3] GET /api/attribute-schemas/category/fashion returns variant fields")
    try:
        r = requests.get(f"{API_URL}/attribute-schemas/category/fashion", timeout=10)
        schema = r.json() if r.status_code == 200 else {}
        fields = schema.get('fields', [])
        
        # Check for size and color fields with variant:true
        variant_fields = [f for f in fields if f.get('variant') == True]
        has_size = any(f.get('key') == 'size' for f in variant_fields)
        has_color = any(f.get('key') == 'color' for f in variant_fields)
        
        passed = r.status_code == 200 and len(variant_fields) > 0 and (has_size or has_color)
        
        log_test("Fashion schema has variant fields (size/color)", passed,
                f"Status: {r.status_code}, Variant fields: {len(variant_fields)}, Has size: {has_size}, Has color: {has_color}")
    except Exception as e:
        log_test("Fashion schema has variant fields (size/color)", False, str(e))
    
    # Test 4: POST /api/orders awards loyalty points
    print("\n[Test 4] POST /api/orders awards loyalty points")
    try:
        # First register a user
        email = f"loyalty+{random.randint(1000,9999)}@test.com"
        r = requests.post(f"{API_URL}/auth/register",
                         json={"email": email, "password": "test123", "name": "Loyalty Test"},
                         timeout=5)
        if r.status_code != 200:
            log_test("POST /api/orders awards loyalty points", False, "Failed to create test user")
        else:
            user_data = r.json()
            user_id = user_data.get('user', {}).get('id')
            
            # Get initial loyalty points
            r = requests.get(f"{API_URL}/wallet/{user_id}", timeout=5)
            initial_points = r.json().get('loyaltyPoints', 0) if r.status_code == 200 else 0
            
            # Create order
            r = requests.get(f"{API_URL}/products?limit=1", timeout=5)
            product = r.json()[0] if r.status_code == 200 else None
            
            if product:
                order_data = {
                    "userId": user_id,
                    "items": [{"id": product['id'], "name": product['name'], "price": product['price'], "quantity": 1, "category": product.get('category', 'test')}],
                    "customer": {"name": "Test", "email": email, "phone": "123"},
                    "address": {"line1": "Test", "city": "Test", "state": "Test", "zip": "12345", "country": "India"},
                    "paymentMethod": "card"
                }
                r = requests.post(f"{API_URL}/orders", json=order_data, timeout=10)
                
                if r.status_code == 200:
                    order = r.json()
                    total = order.get('total', 0)
                    
                    # Check loyalty points after order
                    r = requests.get(f"{API_URL}/wallet/{user_id}", timeout=5)
                    final_points = r.json().get('loyaltyPoints', 0) if r.status_code == 200 else 0
                    
                    points_awarded = final_points - initial_points
                    expected_points = int(total)  # 1 point per $1
                    
                    passed = points_awarded == expected_points
                    
                    log_test("Order awards loyalty points (1 point per $1)", passed,
                            f"Initial: {initial_points}, Final: {final_points}, Awarded: {points_awarded}, Expected: {expected_points}")
                else:
                    log_test("Order awards loyalty points (1 point per $1)", False, f"Order creation failed: {r.status_code}")
            else:
                log_test("Order awards loyalty points (1 point per $1)", False, "No products available")
    except Exception as e:
        log_test("Order awards loyalty points (1 point per $1)", False, str(e))
    
    # Test 5: GET /api/admin/stats
    print("\n[Test 5] GET /api/admin/stats returns expected keys")
    try:
        r = requests.get(f"{API_URL}/admin/stats", timeout=10)
        stats = r.json() if r.status_code == 200 else {}
        
        required_keys = ['revenue', 'orderCount', 'productCount', 'customerCount', 
                        'lowStock', 'recentOrders', 'salesByDay', 'pendingOrders', 
                        'pendingReturns', 'topCategories']
        
        has_all_keys = all(key in stats for key in required_keys)
        
        passed = r.status_code == 200 and has_all_keys
        
        log_test("Admin stats returns all expected keys", passed,
                f"Status: {r.status_code}, Has all keys: {has_all_keys}, Keys: {list(stats.keys())}")
    except Exception as e:
        log_test("Admin stats returns all expected keys", False, str(e))
    
    # Test 6: GET /api/admin/analytics
    print("\n[Test 6] GET /api/admin/analytics returns expected keys")
    try:
        r = requests.get(f"{API_URL}/admin/analytics", timeout=10)
        analytics = r.json() if r.status_code == 200 else {}
        
        required_keys = ['revenue', 'orderCount', 'customerCount', 'aov', 
                        'conversionRate', 'monthlyRevenue', 'topProducts', 'topCategories']
        
        has_all_keys = all(key in analytics for key in required_keys)
        
        passed = r.status_code == 200 and has_all_keys
        
        log_test("Admin analytics returns all expected keys", passed,
                f"Status: {r.status_code}, Has all keys: {has_all_keys}")
    except Exception as e:
        log_test("Admin analytics returns all expected keys", False, str(e))
    
    # Test 7: GET /api/coupons
    print("\n[Test 7] GET /api/coupons returns seeded coupons")
    try:
        r = requests.get(f"{API_URL}/coupons", timeout=10)
        coupons = r.json() if r.status_code == 200 else []
        
        codes = [c.get('code') for c in coupons]
        has_aurora10 = 'AURORA10' in codes
        has_welcome20 = 'WELCOME20' in codes
        has_flat50 = 'FLAT50' in codes
        
        passed = r.status_code == 200 and has_aurora10 and has_welcome20 and has_flat50
        
        log_test("Coupons endpoint returns AURORA10, WELCOME20, FLAT50", passed,
                f"Status: {r.status_code}, Codes: {codes}")
    except Exception as e:
        log_test("Coupons endpoint returns AURORA10, WELCOME20, FLAT50", False, str(e))
    
    # Test 8: Login case-insensitive
    print("\n[Test 8] Login with case-insensitive email")
    try:
        r = requests.post(f"{API_URL}/auth/login",
                         json={"email": "ADMIN@AURORA.SHOP", "password": "admin123"},
                         timeout=5)
        data = r.json() if r.status_code == 200 else {}
        
        passed = r.status_code == 200 and data.get('user', {}).get('role') == 'admin'
        
        log_test("Login works with case-insensitive email", passed,
                f"Status: {r.status_code}, Role: {data.get('user', {}).get('role', 'N/A')}")
    except Exception as e:
        log_test("Login works with case-insensitive email", False, str(e))
    
    # Test 9: GET /api/orders/{id}/invoice (regression)
    print("\n[Test 9] GET /api/orders/{id}/invoice still works")
    try:
        # Get an order first
        r = requests.get(f"{API_URL}/orders?limit=1", timeout=10)
        orders = r.json() if r.status_code == 200 else []
        
        if orders:
            order_id = orders[0].get('id')
            r = requests.get(f"{API_URL}/orders/{order_id}/invoice", timeout=10)
            
            checks = {
                'status_200': r.status_code == 200,
                'content_type_html': 'text/html' in r.headers.get('Content-Type', ''),
                'has_invoice_title': 'INVOICE' in r.text if r.status_code == 200 else False,
                'has_items': '<table>' in r.text if r.status_code == 200 else False,
                'has_total': 'Total' in r.text if r.status_code == 200 else False
            }
            
            passed = all(checks.values())
            
            log_test("Invoice endpoint still works (regression)", passed,
                    f"Checks: {checks}")
        else:
            log_test("Invoice endpoint still works (regression)", False, "No orders available")
    except Exception as e:
        log_test("Invoice endpoint still works (regression)", False, str(e))

def print_summary():
    """Print test summary"""
    print("\n" + "="*80)
    print("TEST SUMMARY")
    print("="*80)
    print(f"Total tests: {test_count}")
    print(f"Passed: {pass_count} ✅")
    print(f"Failed: {fail_count} ❌")
    print(f"Success rate: {(pass_count/test_count*100):.1f}%")
    
    if fail_count > 0:
        print("\n" + "="*80)
        print("FAILED TESTS:")
        print("="*80)
        for i, result in enumerate(test_results, 1):
            if not result['passed']:
                print(f"{i}. {result['name']}")
                if result['details']:
                    print(f"   {result['details']}")

if __name__ == "__main__":
    print("="*80)
    print("AURORA E-COMMERCE BACKEND - SECURITY & SHIPPING FEATURES TEST SUITE")
    print("="*80)
    print(f"Base URL: {BASE_URL}")
    print(f"API URL: {API_URL}")
    print(f"Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    try:
        # Run all test suites
        test_rate_limiting()
        test_input_validation()
        test_nosql_injection()
        test_security_headers()
        test_order_label_and_packing_slip()
        test_regression_sanity()
        
        # Print summary
        print_summary()
        
        print(f"\nTest completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        # Exit with appropriate code
        exit(0 if fail_count == 0 else 1)
    except KeyboardInterrupt:
        print("\n\nTest interrupted by user")
        print_summary()
        exit(1)
    except Exception as e:
        print(f"\n\nFATAL ERROR: {e}")
        import traceback
        traceback.print_exc()
        exit(1)
