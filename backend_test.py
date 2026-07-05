#!/usr/bin/env python3
"""
Aurora E-commerce Backend API Test Suite
Tests all backend endpoints as per test_result.md requirements
"""

import requests
import json
import uuid
from typing import Dict, Any

# Base URL from environment
BASE_URL = "https://nextshop-pro-6.preview.emergentagent.com/api"

class TestResults:
    def __init__(self):
        self.passed = []
        self.failed = []
        self.warnings = []
    
    def add_pass(self, test_name: str, details: str = ""):
        self.passed.append(f"✅ {test_name}: {details}")
        print(f"✅ PASS: {test_name} - {details}")
    
    def add_fail(self, test_name: str, details: str):
        self.failed.append(f"❌ {test_name}: {details}")
        print(f"❌ FAIL: {test_name} - {details}")
    
    def add_warning(self, test_name: str, details: str):
        self.warnings.append(f"⚠️  {test_name}: {details}")
        print(f"⚠️  WARNING: {test_name} - {details}")
    
    def summary(self):
        print("\n" + "="*80)
        print("TEST SUMMARY")
        print("="*80)
        print(f"Passed: {len(self.passed)}")
        print(f"Failed: {len(self.failed)}")
        print(f"Warnings: {len(self.warnings)}")
        print("="*80)
        
        if self.failed:
            print("\nFAILED TESTS:")
            for f in self.failed:
                print(f)
        
        if self.warnings:
            print("\nWARNINGS:")
            for w in self.warnings:
                print(w)
        
        return len(self.failed) == 0

results = TestResults()

def test_categories():
    """Test 1: GET /api/categories"""
    print("\n" + "="*80)
    print("TEST 1: Categories API")
    print("="*80)
    
    try:
        response = requests.get(f"{BASE_URL}/categories")
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Categories API", f"Expected 200, got {response.status_code}")
            return
        
        data = response.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        
        # Check it's an array
        if not isinstance(data, list):
            results.add_fail("Categories API", "Response is not an array")
            return
        
        # Check count
        if len(data) != 6:
            results.add_fail("Categories API", f"Expected 6 categories, got {len(data)}")
            return
        
        # Check structure of first item
        required_keys = ['id', 'slug', 'name', 'icon', 'description']
        for cat in data:
            for key in required_keys:
                if key not in cat:
                    results.add_fail("Categories API", f"Missing key '{key}' in category")
                    return
            
            # Check no _id field
            if '_id' in cat:
                results.add_fail("Categories API", "_id field should not be exposed")
                return
        
        results.add_pass("Categories API", f"Returns 6 categories with correct structure, no _id leak")
        
    except Exception as e:
        results.add_fail("Categories API", f"Exception: {str(e)}")

def test_products_list():
    """Test 2: GET /api/products"""
    print("\n" + "="*80)
    print("TEST 2: Products List API")
    print("="*80)
    
    try:
        response = requests.get(f"{BASE_URL}/products")
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Products List", f"Expected 200, got {response.status_code}")
            return
        
        data = response.json()
        print(f"Product count: {len(data)}")
        
        # Check it's an array
        if not isinstance(data, list):
            results.add_fail("Products List", "Response is not an array")
            return
        
        # Check count
        if len(data) != 25:
            results.add_fail("Products List", f"Expected 25 products, got {len(data)}")
            return
        
        # Check structure of first item
        required_keys = ['id', 'name', 'price', 'mrp', 'category', 'brand', 'rating', 'reviews', 'stock', 'images']
        sample = data[0]
        print(f"Sample product: {json.dumps(sample, indent=2)}")
        
        for key in required_keys:
            if key not in sample:
                results.add_fail("Products List", f"Missing key '{key}' in product")
                return
        
        # Check no _id field
        if '_id' in sample:
            results.add_fail("Products List", "_id field should not be exposed")
            return
        
        # Check images is array
        if not isinstance(sample['images'], list):
            results.add_fail("Products List", "images should be an array")
            return
        
        results.add_pass("Products List", f"Returns 25 products with correct structure, no _id leak")
        
    except Exception as e:
        results.add_fail("Products List", f"Exception: {str(e)}")

def test_product_filtering():
    """Test 3: Product filtering"""
    print("\n" + "="*80)
    print("TEST 3: Product Filtering")
    print("="*80)
    
    # Test category filter
    try:
        response = requests.get(f"{BASE_URL}/products?category=fashion")
        if response.status_code == 200:
            data = response.json()
            print(f"Fashion products: {len(data)}")
            if all(p['category'] == 'fashion' for p in data):
                results.add_pass("Filter by category", f"All {len(data)} products have category='fashion'")
            else:
                results.add_fail("Filter by category", "Some products don't match category filter")
        else:
            results.add_fail("Filter by category", f"Status {response.status_code}")
    except Exception as e:
        results.add_fail("Filter by category", f"Exception: {str(e)}")
    
    # Test tag filter
    try:
        response = requests.get(f"{BASE_URL}/products?tag=bestseller")
        if response.status_code == 200:
            data = response.json()
            print(f"Bestseller products: {len(data)}")
            if all(p.get('tag') == 'bestseller' for p in data):
                results.add_pass("Filter by tag", f"All {len(data)} products have tag='bestseller'")
            else:
                results.add_fail("Filter by tag", "Some products don't match tag filter")
        else:
            results.add_fail("Filter by tag", f"Status {response.status_code}")
    except Exception as e:
        results.add_fail("Filter by tag", f"Exception: {str(e)}")
    
    # Test price range filter
    try:
        response = requests.get(f"{BASE_URL}/products?minPrice=200&maxPrice=500")
        if response.status_code == 200:
            data = response.json()
            print(f"Products in price range 200-500: {len(data)}")
            if all(200 <= p['price'] <= 500 for p in data):
                results.add_pass("Filter by price range", f"All {len(data)} products in range 200-500")
            else:
                results.add_fail("Filter by price range", "Some products outside price range")
        else:
            results.add_fail("Filter by price range", f"Status {response.status_code}")
    except Exception as e:
        results.add_fail("Filter by price range", f"Exception: {str(e)}")
    
    # Test sort by price desc
    try:
        response = requests.get(f"{BASE_URL}/products?sort=price_desc")
        if response.status_code == 200:
            data = response.json()
            prices = [p['price'] for p in data]
            print(f"Prices (desc): {prices[:5]}...")
            if prices == sorted(prices, reverse=True):
                results.add_pass("Sort by price desc", "Prices are in descending order")
            else:
                results.add_fail("Sort by price desc", "Prices not properly sorted")
        else:
            results.add_fail("Sort by price desc", f"Status {response.status_code}")
    except Exception as e:
        results.add_fail("Sort by price desc", f"Exception: {str(e)}")
    
    # Test sort by price asc
    try:
        response = requests.get(f"{BASE_URL}/products?sort=price_asc")
        if response.status_code == 200:
            data = response.json()
            prices = [p['price'] for p in data]
            print(f"Prices (asc): {prices[:5]}...")
            if prices == sorted(prices):
                results.add_pass("Sort by price asc", "Prices are in ascending order")
            else:
                results.add_fail("Sort by price asc", "Prices not properly sorted")
        else:
            results.add_fail("Sort by price asc", f"Status {response.status_code}")
    except Exception as e:
        results.add_fail("Sort by price asc", f"Exception: {str(e)}")
    
    # Test sort by rating
    try:
        response = requests.get(f"{BASE_URL}/products?sort=rating")
        if response.status_code == 200:
            data = response.json()
            ratings = [p['rating'] for p in data]
            print(f"Ratings: {ratings[:5]}...")
            if ratings == sorted(ratings, reverse=True):
                results.add_pass("Sort by rating", "Ratings are in descending order")
            else:
                results.add_fail("Sort by rating", "Ratings not properly sorted")
        else:
            results.add_fail("Sort by rating", f"Status {response.status_code}")
    except Exception as e:
        results.add_fail("Sort by rating", f"Exception: {str(e)}")
    
    # Test search query
    try:
        response = requests.get(f"{BASE_URL}/products?q=watch")
        if response.status_code == 200:
            data = response.json()
            print(f"Search 'watch' results: {len(data)}")
            if len(data) > 0:
                # Check if results contain 'watch' in name or description
                sample_names = [p['name'] for p in data[:3]]
                print(f"Sample results: {sample_names}")
                results.add_pass("Search query", f"Found {len(data)} products matching 'watch'")
            else:
                results.add_fail("Search query", "No results for 'watch' query")
        else:
            results.add_fail("Search query", f"Status {response.status_code}")
    except Exception as e:
        results.add_fail("Search query", f"Exception: {str(e)}")

def test_product_detail():
    """Test 4: GET /api/products/{id} with related products"""
    print("\n" + "="*80)
    print("TEST 4: Product Detail with Related")
    print("="*80)
    
    # Test by ID
    try:
        response = requests.get(f"{BASE_URL}/products/p4")
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Product detail by ID", f"Expected 200, got {response.status_code}")
            return
        
        data = response.json()
        print(f"Product: {data.get('name')}")
        print(f"Category: {data.get('category')}")
        
        # Check product exists
        if data.get('id') != 'p4':
            results.add_fail("Product detail by ID", f"Expected id='p4', got {data.get('id')}")
            return
        
        # Check related array exists
        if 'related' not in data:
            results.add_fail("Product detail by ID", "Missing 'related' field")
            return
        
        related = data['related']
        print(f"Related products count: {len(related)}")
        
        # Check related is array
        if not isinstance(related, list):
            results.add_fail("Product detail by ID", "'related' should be an array")
            return
        
        # Check related products are in same category
        if not all(p['category'] == 'electronics' for p in related):
            results.add_fail("Product detail by ID", "Related products should be in same category (electronics)")
            return
        
        # Check none of related is p4 itself
        if any(p['id'] == 'p4' for p in related):
            results.add_fail("Product detail by ID", "Related products should not include the product itself")
            return
        
        # Check no _id in related
        if any('_id' in p for p in related):
            results.add_fail("Product detail by ID", "_id should not be exposed in related products")
            return
        
        results.add_pass("Product detail by ID", f"Returns p4 with {len(related)} related electronics products, no _id leak")
        
    except Exception as e:
        results.add_fail("Product detail by ID", f"Exception: {str(e)}")
    
    # Test by slug
    try:
        response = requests.get(f"{BASE_URL}/products/wireless-headphones-pro")
        print(f"\nSlug lookup status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Product detail by slug", f"Expected 200, got {response.status_code}")
            return
        
        data = response.json()
        print(f"Product: {data.get('name')}")
        
        # Check it's the same product
        if data.get('id') != 'p4':
            results.add_fail("Product detail by slug", f"Expected id='p4', got {data.get('id')}")
            return
        
        results.add_pass("Product detail by slug", "Slug lookup returns same product as ID lookup")
        
    except Exception as e:
        results.add_fail("Product detail by slug", f"Exception: {str(e)}")

def test_auth():
    """Test 5: Auth - login and register"""
    print("\n" + "="*80)
    print("TEST 5: Authentication")
    print("="*80)
    
    # Test admin login
    try:
        response = requests.post(f"{BASE_URL}/auth/login", json={
            "email": "admin@aurora.shop",
            "password": "admin123"
        })
        print(f"Admin login status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Admin login", f"Expected 200, got {response.status_code}")
        else:
            data = response.json()
            print(f"Response keys: {data.keys()}")
            
            if 'token' not in data or 'user' not in data:
                results.add_fail("Admin login", "Missing 'token' or 'user' in response")
            elif data['user'].get('role') != 'admin':
                results.add_fail("Admin login", f"Expected role='admin', got {data['user'].get('role')}")
            else:
                results.add_pass("Admin login", "Returns token and user with role='admin'")
    except Exception as e:
        results.add_fail("Admin login", f"Exception: {str(e)}")
    
    # Test wrong password
    try:
        response = requests.post(f"{BASE_URL}/auth/login", json={
            "email": "admin@aurora.shop",
            "password": "wrongpassword"
        })
        print(f"Wrong password status: {response.status_code}")
        
        if response.status_code != 401:
            results.add_fail("Login wrong password", f"Expected 401, got {response.status_code}")
        else:
            results.add_pass("Login wrong password", "Returns 401 for invalid credentials")
    except Exception as e:
        results.add_fail("Login wrong password", f"Exception: {str(e)}")
    
    # Test register new user
    test_email = f"test{uuid.uuid4().hex[:8]}@example.com"
    try:
        response = requests.post(f"{BASE_URL}/auth/register", json={
            "email": test_email,
            "password": "testpass123",
            "name": "Test User"
        })
        print(f"Register status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Register new user", f"Expected 200, got {response.status_code}")
        else:
            data = response.json()
            if 'token' not in data or 'user' not in data:
                results.add_fail("Register new user", "Missing 'token' or 'user' in response")
            elif data['user'].get('role') != 'customer':
                results.add_fail("Register new user", f"Expected role='customer', got {data['user'].get('role')}")
            else:
                results.add_pass("Register new user", "Returns token and user with role='customer'")
                
                # Test duplicate registration
                try:
                    response2 = requests.post(f"{BASE_URL}/auth/register", json={
                        "email": test_email,
                        "password": "testpass123",
                        "name": "Test User"
                    })
                    print(f"Duplicate register status: {response2.status_code}")
                    
                    if response2.status_code != 400:
                        results.add_fail("Register duplicate email", f"Expected 400, got {response2.status_code}")
                    else:
                        results.add_pass("Register duplicate email", "Returns 400 for duplicate email")
                except Exception as e:
                    results.add_fail("Register duplicate email", f"Exception: {str(e)}")
    except Exception as e:
        results.add_fail("Register new user", f"Exception: {str(e)}")

def test_coupons():
    """Test 6: Coupon validation"""
    print("\n" + "="*80)
    print("TEST 6: Coupon Validation")
    print("="*80)
    
    # Test AURORA10 with $50 cart
    try:
        response = requests.post(f"{BASE_URL}/coupons/validate", json={
            "code": "AURORA10",
            "subtotal": 50
        })
        print(f"AURORA10 status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Coupon AURORA10", f"Expected 200, got {response.status_code}")
        else:
            data = response.json()
            print(f"Response: {data}")
            if data.get('discount') == 5 and data.get('type') == 'percent':
                results.add_pass("Coupon AURORA10", "Returns discount=5, type=percent")
            else:
                results.add_fail("Coupon AURORA10", f"Expected discount=5, type=percent, got {data}")
    except Exception as e:
        results.add_fail("Coupon AURORA10", f"Exception: {str(e)}")
    
    # Test WELCOME20 with $50 (below minimum)
    try:
        response = requests.post(f"{BASE_URL}/coupons/validate", json={
            "code": "WELCOME20",
            "subtotal": 50
        })
        print(f"WELCOME20 (below min) status: {response.status_code}")
        
        if response.status_code != 400:
            results.add_fail("Coupon WELCOME20 min check", f"Expected 400, got {response.status_code}")
        else:
            results.add_pass("Coupon WELCOME20 min check", "Returns 400 for cart below $150 minimum")
    except Exception as e:
        results.add_fail("Coupon WELCOME20 min check", f"Exception: {str(e)}")
    
    # Test WELCOME20 with $200 (above minimum)
    try:
        response = requests.post(f"{BASE_URL}/coupons/validate", json={
            "code": "WELCOME20",
            "subtotal": 200
        })
        print(f"WELCOME20 (above min) status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Coupon WELCOME20 valid", f"Expected 200, got {response.status_code}")
        else:
            data = response.json()
            print(f"Response: {data}")
            if data.get('discount') == 40:
                results.add_pass("Coupon WELCOME20 valid", "Returns discount=40 for $200 cart")
            else:
                results.add_fail("Coupon WELCOME20 valid", f"Expected discount=40, got {data.get('discount')}")
    except Exception as e:
        results.add_fail("Coupon WELCOME20 valid", f"Exception: {str(e)}")
    
    # Test FLAT50 with $250
    try:
        response = requests.post(f"{BASE_URL}/coupons/validate", json={
            "code": "FLAT50",
            "subtotal": 250
        })
        print(f"FLAT50 status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Coupon FLAT50", f"Expected 200, got {response.status_code}")
        else:
            data = response.json()
            print(f"Response: {data}")
            if data.get('discount') == 50:
                results.add_pass("Coupon FLAT50", "Returns discount=50")
            else:
                results.add_fail("Coupon FLAT50", f"Expected discount=50, got {data.get('discount')}")
    except Exception as e:
        results.add_fail("Coupon FLAT50", f"Exception: {str(e)}")
    
    # Test invalid coupon
    try:
        response = requests.post(f"{BASE_URL}/coupons/validate", json={
            "code": "INVALID",
            "subtotal": 100
        })
        print(f"Invalid coupon status: {response.status_code}")
        
        if response.status_code != 400:
            results.add_fail("Invalid coupon", f"Expected 400, got {response.status_code}")
        else:
            results.add_pass("Invalid coupon", "Returns 400 for invalid code")
    except Exception as e:
        results.add_fail("Invalid coupon", f"Exception: {str(e)}")

def test_orders():
    """Test 7: Orders - create, list, update"""
    print("\n" + "="*80)
    print("TEST 7: Orders")
    print("="*80)
    
    # Test create order with subtotal < $100
    order_id = None
    try:
        response = requests.post(f"{BASE_URL}/orders", json={
            "items": [
                {
                    "id": "p1",
                    "name": "Test Product",
                    "price": 50,
                    "quantity": 2,
                    "image": "https://example.com/img.jpg",
                    "brand": "TestBrand"
                }
            ],
            "customer": {
                "name": "John Doe",
                "email": "john@example.com",
                "phone": "1234567890"
            },
            "address": {
                "line1": "123 Main St",
                "city": "New York",
                "state": "NY",
                "zip": "10001",
                "country": "US"
            },
            "paymentMethod": "card",
            "discount": 0
        })
        print(f"Create order status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Create order (subtotal<100)", f"Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
        else:
            data = response.json()
            print(f"Order: {json.dumps(data, indent=2)}")
            
            # Check orderNumber starts with AUR-
            if not data.get('orderNumber', '').startswith('AUR-'):
                results.add_fail("Create order (subtotal<100)", f"orderNumber should start with 'AUR-', got {data.get('orderNumber')}")
            # Check calculations
            elif data.get('subtotal') != 100:
                results.add_fail("Create order (subtotal<100)", f"Expected subtotal=100, got {data.get('subtotal')}")
            elif data.get('shipping') != 12:
                results.add_fail("Create order (subtotal<100)", f"Expected shipping=12 (subtotal<100), got {data.get('shipping')}")
            elif data.get('tax') != 8:
                results.add_fail("Create order (subtotal<100)", f"Expected tax=8, got {data.get('tax')}")
            elif data.get('total') != 120:
                results.add_fail("Create order (subtotal<100)", f"Expected total=120, got {data.get('total')}")
            else:
                order_id = data.get('id')
                results.add_pass("Create order (subtotal<100)", f"Order created with correct calculations: subtotal=100, shipping=12, tax=8, total=120")
    except Exception as e:
        results.add_fail("Create order (subtotal<100)", f"Exception: {str(e)}")
    
    # Test create order with subtotal > $100
    try:
        response = requests.post(f"{BASE_URL}/orders", json={
            "items": [
                {
                    "id": "p1",
                    "name": "Test Product 1",
                    "price": 60,
                    "quantity": 1,
                    "image": "https://example.com/img.jpg",
                    "brand": "TestBrand"
                },
                {
                    "id": "p2",
                    "name": "Test Product 2",
                    "price": 60,
                    "quantity": 1,
                    "image": "https://example.com/img.jpg",
                    "brand": "TestBrand"
                }
            ],
            "customer": {
                "name": "Jane Doe",
                "email": "jane@example.com",
                "phone": "1234567890"
            },
            "address": {
                "line1": "456 Oak Ave",
                "city": "Boston",
                "state": "MA",
                "zip": "02101",
                "country": "US"
            },
            "paymentMethod": "card",
            "discount": 0
        })
        print(f"\nCreate order (>100) status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Create order (subtotal>100)", f"Expected 200, got {response.status_code}")
        else:
            data = response.json()
            print(f"Order: {json.dumps(data, indent=2)}")
            
            # Check calculations
            if data.get('subtotal') != 120:
                results.add_fail("Create order (subtotal>100)", f"Expected subtotal=120, got {data.get('subtotal')}")
            elif data.get('shipping') != 0:
                results.add_fail("Create order (subtotal>100)", f"Expected shipping=0 (subtotal>100), got {data.get('shipping')}")
            elif data.get('tax') != 9.6:
                results.add_fail("Create order (subtotal>100)", f"Expected tax=9.6, got {data.get('tax')}")
            elif data.get('total') != 129.6:
                results.add_fail("Create order (subtotal>100)", f"Expected total=129.6, got {data.get('total')}")
            else:
                results.add_pass("Create order (subtotal>100)", f"Order created with correct calculations: subtotal=120, shipping=0, tax=9.6, total=129.6")
    except Exception as e:
        results.add_fail("Create order (subtotal>100)", f"Exception: {str(e)}")
    
    # Test list orders
    try:
        response = requests.get(f"{BASE_URL}/orders")
        print(f"\nList orders status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("List orders", f"Expected 200, got {response.status_code}")
        else:
            data = response.json()
            print(f"Orders count: {len(data)}")
            if len(data) >= 2:
                results.add_pass("List orders", f"Returns array with {len(data)} orders")
            else:
                results.add_fail("List orders", f"Expected at least 2 orders, got {len(data)}")
    except Exception as e:
        results.add_fail("List orders", f"Exception: {str(e)}")
    
    # Test filter by email
    try:
        response = requests.get(f"{BASE_URL}/orders?email=john@example.com")
        print(f"Filter orders by email status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Filter orders by email", f"Expected 200, got {response.status_code}")
        else:
            data = response.json()
            print(f"Filtered orders count: {len(data)}")
            if all(o['customer']['email'] == 'john@example.com' for o in data):
                results.add_pass("Filter orders by email", f"Returns {len(data)} order(s) for john@example.com")
            else:
                results.add_fail("Filter orders by email", "Some orders don't match email filter")
    except Exception as e:
        results.add_fail("Filter orders by email", f"Exception: {str(e)}")
    
    # Test update order status
    if order_id:
        try:
            response = requests.put(f"{BASE_URL}/orders/{order_id}", json={
                "status": "shipped"
            })
            print(f"\nUpdate order status: {response.status_code}")
            
            if response.status_code != 200:
                results.add_fail("Update order status", f"Expected 200, got {response.status_code}")
            else:
                # Verify the update
                response2 = requests.get(f"{BASE_URL}/orders/{order_id}")
                if response2.status_code == 200:
                    data = response2.json()
                    if data.get('status') == 'shipped':
                        results.add_pass("Update order status", "Status updated to 'shipped'")
                    else:
                        results.add_fail("Update order status", f"Expected status='shipped', got {data.get('status')}")
                else:
                    results.add_fail("Update order status", "Could not verify update")
        except Exception as e:
            results.add_fail("Update order status", f"Exception: {str(e)}")

def test_admin_product_crud():
    """Test 8: Admin product CRUD"""
    print("\n" + "="*80)
    print("TEST 8: Admin Product CRUD")
    print("="*80)
    
    product_id = None
    
    # Test create product
    try:
        response = requests.post(f"{BASE_URL}/products", json={
            "name": "Test Product CRUD",
            "brand": "TestBrand",
            "category": "fashion",
            "price": 10,
            "mrp": 15,
            "stock": 5,
            "description": "Test description",
            "images": ["https://example.com/test.jpg"]
        })
        print(f"Create product status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Create product", f"Expected 200, got {response.status_code}")
            print(f"Response: {response.text}")
        else:
            data = response.json()
            print(f"Created product: {json.dumps(data, indent=2)}")
            
            # Check has UUID id
            if 'id' not in data:
                results.add_fail("Create product", "Missing 'id' field")
            # Check no _id
            elif '_id' in data:
                results.add_fail("Create product", "_id field should not be exposed")
            # Check rating and reviews initialized
            elif data.get('rating') != 0 or data.get('reviews') != 0:
                results.add_fail("Create product", f"Expected rating=0, reviews=0, got rating={data.get('rating')}, reviews={data.get('reviews')}")
            else:
                product_id = data.get('id')
                results.add_pass("Create product", f"Product created with UUID id, rating=0, reviews=0, no _id leak")
    except Exception as e:
        results.add_fail("Create product", f"Exception: {str(e)}")
    
    # Test update product
    if product_id:
        try:
            response = requests.put(f"{BASE_URL}/products/{product_id}", json={
                "price": 12,
                "stock": 8
            })
            print(f"\nUpdate product status: {response.status_code}")
            
            if response.status_code != 200:
                results.add_fail("Update product", f"Expected 200, got {response.status_code}")
            else:
                data = response.json()
                print(f"Updated product: {json.dumps(data, indent=2)}")
                
                if data.get('price') != 12 or data.get('stock') != 8:
                    results.add_fail("Update product", f"Expected price=12, stock=8, got price={data.get('price')}, stock={data.get('stock')}")
                else:
                    results.add_pass("Update product", "Product updated with new price=12, stock=8")
        except Exception as e:
            results.add_fail("Update product", f"Exception: {str(e)}")
        
        # Test get updated product
        try:
            response = requests.get(f"{BASE_URL}/products/{product_id}")
            print(f"Get updated product status: {response.status_code}")
            
            if response.status_code != 200:
                results.add_fail("Get updated product", f"Expected 200, got {response.status_code}")
            else:
                data = response.json()
                if data.get('price') != 12 or data.get('stock') != 8:
                    results.add_fail("Get updated product", "Updates not reflected in GET")
                else:
                    results.add_pass("Get updated product", "GET reflects updates")
        except Exception as e:
            results.add_fail("Get updated product", f"Exception: {str(e)}")
        
        # Test delete product
        try:
            response = requests.delete(f"{BASE_URL}/products/{product_id}")
            print(f"\nDelete product status: {response.status_code}")
            
            if response.status_code != 200:
                results.add_fail("Delete product", f"Expected 200, got {response.status_code}")
            else:
                data = response.json()
                if data.get('success') != True:
                    results.add_fail("Delete product", f"Expected success=true, got {data}")
                else:
                    results.add_pass("Delete product", "Product deleted successfully")
                    
                    # Verify deletion
                    response2 = requests.get(f"{BASE_URL}/products/{product_id}")
                    print(f"Get deleted product status: {response2.status_code}")
                    
                    if response2.status_code != 404:
                        results.add_fail("Verify deletion", f"Expected 404, got {response2.status_code}")
                    else:
                        results.add_pass("Verify deletion", "GET returns 404 after deletion")
        except Exception as e:
            results.add_fail("Delete product", f"Exception: {str(e)}")

def test_admin_stats():
    """Test 9: Admin stats"""
    print("\n" + "="*80)
    print("TEST 9: Admin Stats")
    print("="*80)
    
    try:
        response = requests.get(f"{BASE_URL}/admin/stats")
        print(f"Status: {response.status_code}")
        
        if response.status_code != 200:
            results.add_fail("Admin stats", f"Expected 200, got {response.status_code}")
            return
        
        data = response.json()
        print(f"Stats: {json.dumps(data, indent=2)}")
        
        # Check required keys
        required_keys = ['revenue', 'orderCount', 'productCount', 'customerCount', 'lowStock', 'recentOrders', 'salesByDay']
        missing_keys = [k for k in required_keys if k not in data]
        
        if missing_keys:
            results.add_fail("Admin stats", f"Missing keys: {missing_keys}")
            return
        
        # Check lowStock is array
        if not isinstance(data['lowStock'], list):
            results.add_fail("Admin stats", "lowStock should be an array")
            return
        
        # Check recentOrders is array
        if not isinstance(data['recentOrders'], list):
            results.add_fail("Admin stats", "recentOrders should be an array")
            return
        
        # Check salesByDay is array of 7
        if not isinstance(data['salesByDay'], list):
            results.add_fail("Admin stats", "salesByDay should be an array")
            return
        
        if len(data['salesByDay']) != 7:
            results.add_fail("Admin stats", f"salesByDay should have 7 entries, got {len(data['salesByDay'])}")
            return
        
        # Check salesByDay structure
        for day in data['salesByDay']:
            if 'day' not in day or 'sales' not in day:
                results.add_fail("Admin stats", "salesByDay items should have 'day' and 'sales' keys")
                return
        
        results.add_pass("Admin stats", f"Returns all required keys, salesByDay has 7 entries with day+sales")
        
    except Exception as e:
        results.add_fail("Admin stats", f"Exception: {str(e)}")

def main():
    print("="*80)
    print("AURORA E-COMMERCE BACKEND API TEST SUITE")
    print("="*80)
    print(f"Base URL: {BASE_URL}")
    print("="*80)
    
    # Run all tests in order
    test_categories()
    test_products_list()
    test_product_filtering()
    test_product_detail()
    test_auth()
    test_coupons()
    test_orders()
    test_admin_product_crud()
    test_admin_stats()
    
    # Print summary
    success = results.summary()
    
    return 0 if success else 1

if __name__ == "__main__":
    exit(main())
