#!/usr/bin/env python3
"""
Test loyalty points feature
"""

import requests
import json
import os
import random

BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://nextshop-pro-6.preview.emergentagent.com')
API_URL = f"{BASE_URL}/api"

print("="*80)
print("FOCUSED TEST: LOYALTY POINTS")
print("="*80)

# Test: POST /api/orders awards loyalty points
print("\n[Test] POST /api/orders awards loyalty points (1 point per $1)")
try:
    # Register a user
    email = f"loyalty+{random.randint(10000,99999)}@test.com"
    r = requests.post(f"{API_URL}/auth/register",
                     json={"email": email, "password": "test123", "name": "Loyalty Test"},
                     timeout=5)
    
    if r.status_code != 200:
        print(f"❌ FAIL: Failed to create test user - Status {r.status_code}")
    else:
        user_data = r.json()
        user_id = user_data.get('user', {}).get('id')
        print(f"✅ Created user: {user_id}")
        
        # Get initial loyalty points
        r = requests.get(f"{API_URL}/wallet/{user_id}", timeout=5)
        wallet = r.json() if r.status_code == 200 else {}
        initial_points = wallet.get('loyaltyPoints', 0)
        print(f"Initial loyalty points: {initial_points}")
        
        # Get a product
        r = requests.get(f"{API_URL}/products?limit=1", timeout=5)
        products = r.json() if r.status_code == 200 else []
        
        if not products:
            print(f"❌ FAIL: No products available")
        else:
            product = products[0]
            print(f"Using product: {product['name']} (₹{product['price']})")
            
            # Create order
            order_data = {
                "userId": user_id,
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
                    "name": "Loyalty Test",
                    "email": email,
                    "phone": "+1234567890"
                },
                "address": {
                    "line1": "123 Test St",
                    "city": "Mumbai",
                    "state": "Maharashtra",
                    "zip": "400001",
                    "country": "India"
                },
                "paymentMethod": "card"
            }
            
            r = requests.post(f"{API_URL}/orders", json=order_data, timeout=10)
            
            if r.status_code != 200:
                print(f"❌ FAIL: Order creation failed - Status {r.status_code}")
            else:
                order = r.json()
                order_total = order.get('total', 0)
                print(f"✅ Order created: {order.get('orderNumber')}")
                print(f"Order total: ₹{order_total}")
                
                # Check loyalty points after order
                r = requests.get(f"{API_URL}/wallet/{user_id}", timeout=5)
                wallet = r.json() if r.status_code == 200 else {}
                final_points = wallet.get('loyaltyPoints', 0)
                
                points_awarded = final_points - initial_points
                expected_points = int(order_total)  # 1 point per ₹1
                
                print(f"Final loyalty points: {final_points}")
                print(f"Points awarded: {points_awarded}")
                print(f"Expected points: {expected_points}")
                
                if points_awarded == expected_points:
                    print(f"✅ PASS - Loyalty points awarded correctly")
                else:
                    print(f"❌ FAIL - Expected {expected_points} points, got {points_awarded}")
except Exception as e:
    print(f"❌ FAIL: {e}")
    import traceback
    traceback.print_exc()

print("\n" + "="*80)
print("TEST COMPLETE")
print("="*80)
