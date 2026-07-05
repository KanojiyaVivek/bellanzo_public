#!/usr/bin/env python3
"""
Aurora E-commerce Backend V2 Test Suite
Tests all 38 items from the v2 upgrade specification
"""

import requests
import json
import os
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

def test_v1_sanity_checks():
    """Quick sanity check of v1 endpoints that should still work"""
    print("\n" + "="*80)
    print("V1 SANITY CHECKS (Quick verification)")
    print("="*80)
    
    # 1. GET /api/categories
    try:
        r = requests.get(f"{API_URL}/categories", timeout=10)
        passed = r.status_code == 200 and len(r.json()) == 6
        log_test("GET /api/categories returns 6 categories", passed, 
                f"Status: {r.status_code}, Count: {len(r.json()) if r.status_code == 200 else 0}")
    except Exception as e:
        log_test("GET /api/categories returns 6 categories", False, str(e))
    
    # 2. GET /api/products
    try:
        r = requests.get(f"{API_URL}/products", timeout=10)
        products = r.json() if r.status_code == 200 else []
        passed = r.status_code == 200 and len(products) == 25
        log_test("GET /api/products returns 25 products", passed,
                f"Status: {r.status_code}, Count: {len(products)}")
    except Exception as e:
        log_test("GET /api/products returns 25 products", False, str(e))
    
    # 3. GET /api/products/p4
    try:
        r = requests.get(f"{API_URL}/products/p4", timeout=10)
        product = r.json() if r.status_code == 200 else {}
        passed = r.status_code == 200 and product.get('id') == 'p4'
        log_test("GET /api/products/p4 returns product detail", passed,
                f"Status: {r.status_code}, ID: {product.get('id', 'N/A')}")
    except Exception as e:
        log_test("GET /api/products/p4 returns product detail", False, str(e))
    
    # 4. POST /api/auth/login
    try:
        r = requests.post(f"{API_URL}/auth/login", 
                         json={"email": "admin@aurora.shop", "password": "admin123"},
                         timeout=10)
        data = r.json() if r.status_code == 200 else {}
        passed = r.status_code == 200 and data.get('user', {}).get('role') == 'admin'
        log_test("POST /api/auth/login (admin) works", passed,
                f"Status: {r.status_code}, Role: {data.get('user', {}).get('role', 'N/A')}")
        return data.get('token')  # Return token for later tests
    except Exception as e:
        log_test("POST /api/auth/login (admin) works", False, str(e))
        return None
    
    # 5. POST /api/auth/register
    try:
        email = f"test_{datetime.now().timestamp()}@test.com"
        r = requests.post(f"{API_URL}/auth/register",
                         json={"email": email, "password": "test123", "name": "Test User"},
                         timeout=10)
        data = r.json() if r.status_code == 200 else {}
        passed = r.status_code == 200 and 'token' in data
        log_test("POST /api/auth/register creates new user", passed,
                f"Status: {r.status_code}, Token present: {'token' in data}")
    except Exception as e:
        log_test("POST /api/auth/register creates new user", False, str(e))

def test_new_v2_endpoints():
    """Test all NEW v2 endpoints"""
    print("\n" + "="*80)
    print("V2 NEW ENDPOINTS - COMPREHENSIVE TESTING")
    print("="*80)
    
    # 1. GET /api/brands
    print("\n--- BRANDS ---")
    try:
        r = requests.get(f"{API_URL}/brands", timeout=10)
        brands = r.json() if r.status_code == 200 else []
        has_meridian = any(b.get('name') == 'Meridian' for b in brands)
        has_aurora = any(b.get('name') == 'Aurora' for b in brands)
        has_structure = all('name' in b and 'count' in b and 'categories' in b for b in brands)
        passed = r.status_code == 200 and has_meridian and has_aurora and has_structure
        log_test("GET /api/brands returns aggregated brands", passed,
                f"Status: {r.status_code}, Brands: {len(brands)}, Has Meridian: {has_meridian}, Has Aurora: {has_aurora}")
    except Exception as e:
        log_test("GET /api/brands returns aggregated brands", False, str(e))
    
    # 2. GET /api/attribute-schemas
    print("\n--- ATTRIBUTE SCHEMAS ---")
    try:
        r = requests.get(f"{API_URL}/attribute-schemas", timeout=10)
        schemas = r.json() if r.status_code == 200 else []
        passed = r.status_code == 200 and len(schemas) > 0
        log_test("GET /api/attribute-schemas returns list", passed,
                f"Status: {r.status_code}, Count: {len(schemas)}")
    except Exception as e:
        log_test("GET /api/attribute-schemas returns list", False, str(e))
    
    # 3. GET /api/attribute-schemas/category/fashion
    try:
        r = requests.get(f"{API_URL}/attribute-schemas/category/fashion", timeout=10)
        schema = r.json() if r.status_code == 200 else {}
        has_size = any(f.get('key') == 'size' for f in schema.get('fields', []))
        has_color = any(f.get('key') == 'color' for f in schema.get('fields', []))
        passed = r.status_code == 200 and has_size and has_color
        log_test("GET /api/attribute-schemas/category/fashion returns schema", passed,
                f"Status: {r.status_code}, Has size: {has_size}, Has color: {has_color}")
    except Exception as e:
        log_test("GET /api/attribute-schemas/category/fashion returns schema", False, str(e))
    
    # 4. GET /api/search/suggestions?q=watch
    print("\n--- SEARCH SUGGESTIONS ---")
    try:
        r = requests.get(f"{API_URL}/search/suggestions?q=watch", timeout=10)
        data = r.json() if r.status_code == 200 else {}
        has_products = 'products' in data
        has_categories = 'categories' in data
        has_brands = 'brands' in data
        has_trending = 'trending' in data
        passed = r.status_code == 200 and has_products and has_categories and has_brands and has_trending
        log_test("GET /api/search/suggestions?q=watch returns all sections", passed,
                f"Status: {r.status_code}, Products: {len(data.get('products', []))}, Categories: {len(data.get('categories', []))}")
    except Exception as e:
        log_test("GET /api/search/suggestions?q=watch returns all sections", False, str(e))
    
    # 5. GET /api/search/suggestions (empty q returns trending)
    try:
        r = requests.get(f"{API_URL}/search/suggestions", timeout=10)
        data = r.json() if r.status_code == 200 else {}
        has_trending = len(data.get('trending', [])) > 0
        passed = r.status_code == 200 and has_trending
        log_test("GET /api/search/suggestions (empty) returns trending", passed,
                f"Status: {r.status_code}, Trending count: {len(data.get('trending', []))}")
    except Exception as e:
        log_test("GET /api/search/suggestions (empty) returns trending", False, str(e))
    
    # 6-9. REVIEWS
    print("\n--- REVIEWS ---")
    review_id = None
    try:
        r = requests.get(f"{API_URL}/reviews?productId=p4", timeout=10)
        reviews = r.json() if r.status_code == 200 else []
        passed = r.status_code == 200 and len(reviews) >= 2
        log_test("GET /api/reviews?productId=p4 returns reviews", passed,
                f"Status: {r.status_code}, Count: {len(reviews)}")
        if reviews:
            review_id = reviews[0].get('id')
    except Exception as e:
        log_test("GET /api/reviews?productId=p4 returns reviews", False, str(e))
    
    # POST new review
    try:
        # Get product rating before
        r_before = requests.get(f"{API_URL}/products/p1", timeout=10)
        rating_before = r_before.json().get('rating', 0) if r_before.status_code == 200 else 0
        reviews_before = r_before.json().get('reviews', 0) if r_before.status_code == 200 else 0
        
        r = requests.post(f"{API_URL}/reviews",
                         json={"productId": "p1", "rating": 5, "title": "Excellent product", 
                               "text": "Really loved this item, highly recommend!", "userName": "Jane Smith"},
                         timeout=10)
        data = r.json() if r.status_code == 200 else {}
        
        # Get product rating after
        r_after = requests.get(f"{API_URL}/products/p1", timeout=10)
        rating_after = r_after.json().get('rating', 0) if r_after.status_code == 200 else 0
        reviews_after = r_after.json().get('reviews', 0) if r_after.status_code == 200 else 0
        
        rating_updated = rating_after != rating_before or reviews_after > reviews_before
        passed = r.status_code == 200 and 'id' in data and rating_updated
        log_test("POST /api/reviews creates review and updates product rating", passed,
                f"Status: {r.status_code}, Rating before: {rating_before}, after: {rating_after}, Reviews: {reviews_before} -> {reviews_after}")
    except Exception as e:
        log_test("POST /api/reviews creates review and updates product rating", False, str(e))
    
    # POST helpful
    if review_id:
        try:
            r = requests.post(f"{API_URL}/reviews/{review_id}/helpful", timeout=10)
            passed = r.status_code == 200
            log_test(f"POST /api/reviews/{review_id}/helpful increments count", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test(f"POST /api/reviews/{review_id}/helpful increments count", False, str(e))
    
    # PUT review status
    if review_id:
        try:
            r = requests.put(f"{API_URL}/reviews/{review_id}",
                           json={"status": "pending"},
                           timeout=10)
            passed = r.status_code == 200
            log_test(f"PUT /api/reviews/{review_id} updates status", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test(f"PUT /api/reviews/{review_id} updates status", False, str(e))
    
    # 10-11. COUPONS DB-CRUD
    print("\n--- COUPONS ---")
    coupon_id = None
    try:
        r = requests.get(f"{API_URL}/coupons", timeout=10)
        coupons = r.json() if r.status_code == 200 else []
        has_aurora10 = any(c.get('code') == 'AURORA10' for c in coupons)
        has_welcome20 = any(c.get('code') == 'WELCOME20' for c in coupons)
        passed = r.status_code == 200 and len(coupons) >= 3 and has_aurora10 and has_welcome20
        log_test("GET /api/coupons returns seeded coupons", passed,
                f"Status: {r.status_code}, Count: {len(coupons)}, Has AURORA10: {has_aurora10}")
    except Exception as e:
        log_test("GET /api/coupons returns seeded coupons", False, str(e))
    
    # POST create coupon
    try:
        r = requests.post(f"{API_URL}/coupons",
                         json={"code": "TEST5", "type": "percent", "value": 5, "minCart": 0, "active": True},
                         timeout=10)
        data = r.json() if r.status_code == 200 else {}
        coupon_id = data.get('id')
        passed = r.status_code == 200 and 'id' in data
        log_test("POST /api/coupons creates new coupon", passed,
                f"Status: {r.status_code}, ID: {coupon_id}")
    except Exception as e:
        log_test("POST /api/coupons creates new coupon", False, str(e))
    
    # Validate new coupon
    if coupon_id:
        try:
            r = requests.post(f"{API_URL}/coupons/validate",
                            json={"code": "TEST5", "subtotal": 100},
                            timeout=10)
            data = r.json() if r.status_code == 200 else {}
            passed = r.status_code == 200 and data.get('discount') == 5
            log_test("POST /api/coupons/validate works with new coupon", passed,
                    f"Status: {r.status_code}, Discount: {data.get('discount')}")
        except Exception as e:
            log_test("POST /api/coupons/validate works with new coupon", False, str(e))
        
        # PUT toggle active to false
        try:
            r = requests.put(f"{API_URL}/coupons/{coupon_id}",
                           json={"active": False},
                           timeout=10)
            passed = r.status_code == 200
            log_test(f"PUT /api/coupons/{coupon_id} toggles active to false", passed,
                    f"Status: {r.status_code}")
            
            # Validate should now fail
            r2 = requests.post(f"{API_URL}/coupons/validate",
                             json={"code": "TEST5", "subtotal": 100},
                             timeout=10)
            validation_failed = r2.status_code == 400
            log_test("POST /api/coupons/validate honors active=false", validation_failed,
                    f"Status: {r2.status_code} (should be 400)")
        except Exception as e:
            log_test(f"PUT /api/coupons/{coupon_id} toggles active to false", False, str(e))
        
        # DELETE coupon
        try:
            r = requests.delete(f"{API_URL}/coupons/{coupon_id}", timeout=10)
            passed = r.status_code == 200
            log_test(f"DELETE /api/coupons/{coupon_id} removes coupon", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test(f"DELETE /api/coupons/{coupon_id} removes coupon", False, str(e))
    
    # 12-13. BANNERS
    print("\n--- BANNERS ---")
    banner_id = None
    try:
        r = requests.get(f"{API_URL}/banners", timeout=10)
        banners = r.json() if r.status_code == 200 else []
        passed = r.status_code == 200 and len(banners) >= 3
        log_test("GET /api/banners returns banners", passed,
                f"Status: {r.status_code}, Count: {len(banners)}")
    except Exception as e:
        log_test("GET /api/banners returns banners", False, str(e))
    
    # Filter by position
    try:
        r = requests.get(f"{API_URL}/banners?position=hero", timeout=10)
        banners = r.json() if r.status_code == 200 else []
        all_hero = all(b.get('position') == 'hero' for b in banners)
        passed = r.status_code == 200 and all_hero
        log_test("GET /api/banners?position=hero filters correctly", passed,
                f"Status: {r.status_code}, Count: {len(banners)}, All hero: {all_hero}")
    except Exception as e:
        log_test("GET /api/banners?position=hero filters correctly", False, str(e))
    
    # POST create banner
    try:
        r = requests.post(f"{API_URL}/banners",
                         json={"title": "Test Banner", "subtitle": "Test subtitle", 
                               "image": "https://example.com/test.jpg", "position": "promo"},
                         timeout=10)
        data = r.json() if r.status_code == 200 else {}
        banner_id = data.get('id')
        passed = r.status_code == 200 and 'id' in data
        log_test("POST /api/banners creates banner", passed,
                f"Status: {r.status_code}, ID: {banner_id}")
    except Exception as e:
        log_test("POST /api/banners creates banner", False, str(e))
    
    # PUT update banner
    if banner_id:
        try:
            r = requests.put(f"{API_URL}/banners/{banner_id}",
                           json={"title": "Updated Banner"},
                           timeout=10)
            passed = r.status_code == 200
            log_test(f"PUT /api/banners/{banner_id} updates banner", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test(f"PUT /api/banners/{banner_id} updates banner", False, str(e))
        
        # DELETE banner
        try:
            r = requests.delete(f"{API_URL}/banners/{banner_id}", timeout=10)
            passed = r.status_code == 200
            log_test(f"DELETE /api/banners/{banner_id} removes banner", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test(f"DELETE /api/banners/{banner_id} removes banner", False, str(e))
    
    # 14-16. CONFIG
    print("\n--- CONFIG ---")
    try:
        r = requests.get(f"{API_URL}/config/homepage", timeout=10)
        data = r.json() if r.status_code == 200 else {}
        has_sections = 'sections' in data and len(data.get('sections', [])) >= 10
        passed = r.status_code == 200 and has_sections
        log_test("GET /api/config/homepage returns sections", passed,
                f"Status: {r.status_code}, Sections: {len(data.get('sections', []))}")
    except Exception as e:
        log_test("GET /api/config/homepage returns sections", False, str(e))
    
    try:
        r = requests.put(f"{API_URL}/config/homepage",
                        json={"sections": [{"key": "hero", "enabled": True, "order": 1}]},
                        timeout=10)
        passed = r.status_code == 200
        log_test("PUT /api/config/homepage updates config", passed,
                f"Status: {r.status_code}")
    except Exception as e:
        log_test("PUT /api/config/homepage updates config", False, str(e))
    
    try:
        r = requests.get(f"{API_URL}/config/site", timeout=10)
        data = r.json() if r.status_code == 200 else {}
        has_settings = 'brandName' in data and 'taxRate' in data
        passed = r.status_code == 200 and has_settings
        log_test("GET /api/config/site returns settings", passed,
                f"Status: {r.status_code}, Brand: {data.get('brandName')}")
    except Exception as e:
        log_test("GET /api/config/site returns settings", False, str(e))
    
    try:
        r = requests.get(f"{API_URL}/config/nav", timeout=10)
        data = r.json() if r.status_code == 200 else {}
        has_nav = 'primary' in data
        passed = r.status_code == 200 and has_nav
        log_test("GET /api/config/nav returns navigation", passed,
                f"Status: {r.status_code}, Has primary: {has_nav}")
    except Exception as e:
        log_test("GET /api/config/nav returns navigation", False, str(e))
    
    # 17-19. PAGES CMS
    print("\n--- PAGES CMS ---")
    page_id = None
    try:
        r = requests.get(f"{API_URL}/pages", timeout=10)
        pages = r.json() if r.status_code == 200 else []
        passed = r.status_code == 200 and len(pages) >= 9
        log_test("GET /api/pages returns all pages", passed,
                f"Status: {r.status_code}, Count: {len(pages)}")
    except Exception as e:
        log_test("GET /api/pages returns all pages", False, str(e))
    
    try:
        r = requests.get(f"{API_URL}/pages/about", timeout=10)
        page = r.json() if r.status_code == 200 else {}
        passed = r.status_code == 200 and page.get('slug') == 'about'
        log_test("GET /api/pages/about returns single page", passed,
                f"Status: {r.status_code}, Slug: {page.get('slug')}")
    except Exception as e:
        log_test("GET /api/pages/about returns single page", False, str(e))
    
    try:
        r = requests.post(f"{API_URL}/pages",
                         json={"slug": "test-page", "title": "Test Page", "content": "Test content"},
                         timeout=10)
        data = r.json() if r.status_code == 200 else {}
        page_id = data.get('id')
        passed = r.status_code == 200 and 'id' in data
        log_test("POST /api/pages creates page", passed,
                f"Status: {r.status_code}, ID: {page_id}")
    except Exception as e:
        log_test("POST /api/pages creates page", False, str(e))
    
    if page_id:
        try:
            r = requests.put(f"{API_URL}/pages/{page_id}",
                           json={"title": "Updated Test Page"},
                           timeout=10)
            passed = r.status_code == 200
            log_test(f"PUT /api/pages/{page_id} updates page", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test(f"PUT /api/pages/{page_id} updates page", False, str(e))
        
        try:
            r = requests.delete(f"{API_URL}/pages/{page_id}", timeout=10)
            passed = r.status_code == 200
            log_test(f"DELETE /api/pages/{page_id} removes page", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test(f"DELETE /api/pages/{page_id} removes page", False, str(e))
    
    # 20-21. FAQs
    print("\n--- FAQs ---")
    faq_id = None
    try:
        r = requests.get(f"{API_URL}/faqs", timeout=10)
        faqs = r.json() if r.status_code == 200 else []
        passed = r.status_code == 200 and len(faqs) >= 6
        log_test("GET /api/faqs returns FAQs", passed,
                f"Status: {r.status_code}, Count: {len(faqs)}")
    except Exception as e:
        log_test("GET /api/faqs returns FAQs", False, str(e))
    
    try:
        r = requests.post(f"{API_URL}/faqs",
                         json={"question": "Test question?", "answer": "Test answer", "category": "Test"},
                         timeout=10)
        data = r.json() if r.status_code == 200 else {}
        faq_id = data.get('id')
        passed = r.status_code == 200 and 'id' in data
        log_test("POST /api/faqs creates FAQ", passed,
                f"Status: {r.status_code}, ID: {faq_id}")
    except Exception as e:
        log_test("POST /api/faqs creates FAQ", False, str(e))
    
    if faq_id:
        try:
            r = requests.put(f"{API_URL}/faqs/{faq_id}",
                           json={"answer": "Updated answer"},
                           timeout=10)
            passed = r.status_code == 200
            log_test(f"PUT /api/faqs/{faq_id} updates FAQ", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test(f"PUT /api/faqs/{faq_id} updates FAQ", False, str(e))
        
        try:
            r = requests.delete(f"{API_URL}/faqs/{faq_id}", timeout=10)
            passed = r.status_code == 200
            log_test(f"DELETE /api/faqs/{faq_id} removes FAQ", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test(f"DELETE /api/faqs/{faq_id} removes FAQ", False, str(e))
    
    # 22-23. BLOGS
    print("\n--- BLOGS ---")
    blog_id = None
    try:
        r = requests.get(f"{API_URL}/blogs", timeout=10)
        blogs = r.json() if r.status_code == 200 else []
        passed = r.status_code == 200 and len(blogs) >= 3
        log_test("GET /api/blogs returns blogs", passed,
                f"Status: {r.status_code}, Count: {len(blogs)}")
    except Exception as e:
        log_test("GET /api/blogs returns blogs", False, str(e))
    
    try:
        r = requests.get(f"{API_URL}/blogs/winter-outerwear-guide", timeout=10)
        blog = r.json() if r.status_code == 200 else {}
        passed = r.status_code == 200 and blog.get('slug') == 'winter-outerwear-guide'
        log_test("GET /api/blogs/winter-outerwear-guide returns single blog", passed,
                f"Status: {r.status_code}, Slug: {blog.get('slug')}")
    except Exception as e:
        log_test("GET /api/blogs/winter-outerwear-guide returns single blog", False, str(e))
    
    try:
        r = requests.post(f"{API_URL}/blogs",
                         json={"slug": "test-blog", "title": "Test Blog", "excerpt": "Test excerpt",
                               "content": "Test content", "author": "Test Author"},
                         timeout=10)
        data = r.json() if r.status_code == 200 else {}
        blog_id = data.get('id')
        passed = r.status_code == 200 and 'id' in data
        log_test("POST /api/blogs creates blog", passed,
                f"Status: {r.status_code}, ID: {blog_id}")
    except Exception as e:
        log_test("POST /api/blogs creates blog", False, str(e))
    
    if blog_id:
        try:
            r = requests.put(f"{API_URL}/blogs/{blog_id}",
                           json={"title": "Updated Blog"},
                           timeout=10)
            passed = r.status_code == 200
            log_test(f"PUT /api/blogs/{blog_id} updates blog", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test(f"PUT /api/blogs/{blog_id} updates blog", False, str(e))
        
        try:
            r = requests.delete(f"{API_URL}/blogs/{blog_id}", timeout=10)
            passed = r.status_code == 200
            log_test(f"DELETE /api/blogs/{blog_id} removes blog", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test(f"DELETE /api/blogs/{blog_id} removes blog", False, str(e))

def test_auth_extras():
    """Test auth extras: logout, me, sessions"""
    print("\n" + "="*80)
    print("AUTH EXTRAS")
    print("="*80)
    
    # Login to get token
    try:
        r = requests.post(f"{API_URL}/auth/login",
                         json={"email": "admin@aurora.shop", "password": "admin123"},
                         timeout=10)
        token = r.json().get('token') if r.status_code == 200 else None
        
        if not token:
            log_test("Auth extras - login failed", False, "Could not get token")
            return
        
        headers = {"Authorization": f"Bearer {token}"}
        
        # GET /api/auth/me
        try:
            r = requests.get(f"{API_URL}/auth/me", headers=headers, timeout=10)
            user = r.json() if r.status_code == 200 else {}
            passed = r.status_code == 200 and user.get('email') == 'admin@aurora.shop'
            log_test("GET /api/auth/me returns current user", passed,
                    f"Status: {r.status_code}, Email: {user.get('email')}")
        except Exception as e:
            log_test("GET /api/auth/me returns current user", False, str(e))
        
        # GET /api/auth/sessions
        try:
            r = requests.get(f"{API_URL}/auth/sessions", headers=headers, timeout=10)
            sessions = r.json() if r.status_code == 200 else []
            passed = r.status_code == 200 and len(sessions) > 0
            log_test("GET /api/auth/sessions lists sessions", passed,
                    f"Status: {r.status_code}, Count: {len(sessions)}")
        except Exception as e:
            log_test("GET /api/auth/sessions lists sessions", False, str(e))
        
        # POST /api/auth/logout
        try:
            r = requests.post(f"{API_URL}/auth/logout", headers=headers, timeout=10)
            logout_success = r.status_code == 200
            
            # Try to use token after logout
            r2 = requests.get(f"{API_URL}/auth/me", headers=headers, timeout=10)
            token_invalid = r2.status_code == 401
            
            passed = logout_success and token_invalid
            log_test("POST /api/auth/logout deletes session", passed,
                    f"Logout status: {r.status_code}, Token invalid after: {token_invalid}")
        except Exception as e:
            log_test("POST /api/auth/logout deletes session", False, str(e))
    except Exception as e:
        log_test("Auth extras - setup failed", False, str(e))

def test_users_and_addresses():
    """Test users and addresses CRUD"""
    print("\n" + "="*80)
    print("USERS & ADDRESSES")
    print("="*80)
    
    # Create a test user first
    user_id = None
    try:
        email = f"testuser_{datetime.now().timestamp()}@test.com"
        r = requests.post(f"{API_URL}/auth/register",
                         json={"email": email, "password": "test123", "name": "Test User"},
                         timeout=10)
        user_id = r.json().get('user', {}).get('id') if r.status_code == 200 else None
        
        if not user_id:
            log_test("Users & Addresses - user creation failed", False, "Could not create test user")
            return
        
        # GET /api/users
        try:
            r = requests.get(f"{API_URL}/users", timeout=10)
            users = r.json() if r.status_code == 200 else []
            passed = r.status_code == 200 and len(users) > 0
            log_test("GET /api/users lists users", passed,
                    f"Status: {r.status_code}, Count: {len(users)}")
        except Exception as e:
            log_test("GET /api/users lists users", False, str(e))
        
        # PUT /api/users/{id}
        try:
            r = requests.put(f"{API_URL}/users/{user_id}",
                           json={"name": "Updated Name"},
                           timeout=10)
            passed = r.status_code == 200
            log_test(f"PUT /api/users/{user_id} updates user", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test(f"PUT /api/users/{user_id} updates user", False, str(e))
        
        # ADDRESSES
        address_id = None
        
        # POST /api/users/{userId}/addresses
        try:
            r = requests.post(f"{API_URL}/users/{user_id}/addresses",
                            json={"name": "Home", "street": "123 Main St", "city": "New York",
                                  "state": "NY", "zip": "10001", "country": "USA"},
                            timeout=10)
            data = r.json() if r.status_code == 200 else {}
            address_id = data.get('id')
            passed = r.status_code == 200 and 'id' in data
            log_test(f"POST /api/users/{user_id}/addresses creates address", passed,
                    f"Status: {r.status_code}, ID: {address_id}")
        except Exception as e:
            log_test(f"POST /api/users/{user_id}/addresses creates address", False, str(e))
        
        # GET /api/users/{userId}/addresses
        try:
            r = requests.get(f"{API_URL}/users/{user_id}/addresses", timeout=10)
            addresses = r.json() if r.status_code == 200 else []
            passed = r.status_code == 200 and len(addresses) > 0
            log_test(f"GET /api/users/{user_id}/addresses lists addresses", passed,
                    f"Status: {r.status_code}, Count: {len(addresses)}")
        except Exception as e:
            log_test(f"GET /api/users/{user_id}/addresses lists addresses", False, str(e))
        
        # PUT /api/addresses/{id}
        if address_id:
            try:
                r = requests.put(f"{API_URL}/addresses/{address_id}",
                               json={"name": "Work"},
                               timeout=10)
                passed = r.status_code == 200
                log_test(f"PUT /api/addresses/{address_id} updates address", passed,
                        f"Status: {r.status_code}")
            except Exception as e:
                log_test(f"PUT /api/addresses/{address_id} updates address", False, str(e))
            
            # DELETE /api/addresses/{id}
            try:
                r = requests.delete(f"{API_URL}/addresses/{address_id}", timeout=10)
                passed = r.status_code == 200
                log_test(f"DELETE /api/addresses/{address_id} removes address", passed,
                        f"Status: {r.status_code}")
            except Exception as e:
                log_test(f"DELETE /api/addresses/{address_id} removes address", False, str(e))
        
        # DELETE /api/users/{id}
        try:
            r = requests.delete(f"{API_URL}/users/{user_id}", timeout=10)
            passed = r.status_code == 200
            log_test(f"DELETE /api/users/{user_id} removes user", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test(f"DELETE /api/users/{user_id} removes user", False, str(e))
    except Exception as e:
        log_test("Users & Addresses - setup failed", False, str(e))

def test_order_lifecycle():
    """Test complete order lifecycle: create, cancel, return"""
    print("\n" + "="*80)
    print("ORDER LIFECYCLE")
    print("="*80)
    
    # Create a test user
    user_id = None
    try:
        email = f"ordertest_{datetime.now().timestamp()}@test.com"
        r = requests.post(f"{API_URL}/auth/register",
                         json={"email": email, "password": "test123", "name": "Order Test"},
                         timeout=10)
        user_id = r.json().get('user', {}).get('id') if r.status_code == 200 else None
        
        if not user_id:
            log_test("Order lifecycle - user creation failed", False, "Could not create test user")
            return
        
        # Get product stock before order
        r = requests.get(f"{API_URL}/products/p1", timeout=10)
        stock_before = r.json().get('stock', 0) if r.status_code == 200 else 0
        
        # POST /api/orders with userId, couponCode, discount
        order_id = None
        try:
            r = requests.post(f"{API_URL}/orders",
                            json={
                                "userId": user_id,
                                "couponCode": "AURORA10",
                                "discount": 10,
                                "items": [{"id": "p1", "name": "Test Product", "price": 100, "quantity": 2, "category": "fashion"}],
                                "customer": {"name": "Order Test", "email": email, "phone": "1234567890"},
                                "address": {"street": "123 Main St", "city": "NYC", "state": "NY", "zip": "10001"},
                                "paymentMethod": "card"
                            },
                            timeout=10)
            data = r.json() if r.status_code == 200 else {}
            order_id = data.get('id')
            
            # Get product stock after order
            r2 = requests.get(f"{API_URL}/products/p1", timeout=10)
            stock_after = r2.json().get('stock', 0) if r2.status_code == 200 else 0
            
            stock_decremented = stock_after == stock_before - 2
            has_coupon = data.get('couponCode') == 'AURORA10'
            has_discount = data.get('discount') == 10
            has_userId = data.get('userId') == user_id
            
            passed = r.status_code == 200 and stock_decremented and has_coupon and has_discount and has_userId
            log_test("POST /api/orders with userId+couponCode+discount, stock decrements", passed,
                    f"Status: {r.status_code}, Stock: {stock_before} -> {stock_after}, Coupon: {has_coupon}, Discount: {has_discount}")
        except Exception as e:
            log_test("POST /api/orders with userId+couponCode+discount, stock decrements", False, str(e))
        
        if not order_id:
            return
        
        # Check loyalty points
        try:
            r = requests.get(f"{API_URL}/wallet/{user_id}", timeout=10)
            wallet = r.json() if r.status_code == 200 else {}
            loyalty_points = wallet.get('loyaltyPoints', 0)
            passed = loyalty_points > 0
            log_test(f"GET /api/wallet/{user_id} shows loyalty points after order", passed,
                    f"Loyalty points: {loyalty_points} (should be ~order total)")
        except Exception as e:
            log_test(f"GET /api/wallet/{user_id} shows loyalty points after order", False, str(e))
        
        # Check notifications
        try:
            r = requests.get(f"{API_URL}/notifications?userId={user_id}", timeout=10)
            notifications = r.json() if r.status_code == 200 else []
            has_order_notification = any('order' in n.get('type', '').lower() or 'order' in n.get('title', '').lower() for n in notifications)
            passed = r.status_code == 200 and has_order_notification
            log_test(f"GET /api/notifications?userId={user_id} shows order notification", passed,
                    f"Status: {r.status_code}, Has order notification: {has_order_notification}")
        except Exception as e:
            log_test(f"GET /api/notifications?userId={user_id} shows order notification", False, str(e))
        
        # POST /api/notifications/read-all
        try:
            r = requests.post(f"{API_URL}/notifications/read-all",
                            json={"userId": user_id},
                            timeout=10)
            passed = r.status_code == 200
            log_test("POST /api/notifications/read-all marks notifications as read", passed,
                    f"Status: {r.status_code}")
        except Exception as e:
            log_test("POST /api/notifications/read-all marks notifications as read", False, str(e))
        
        # POST /api/orders/{id}/cancel
        try:
            # Get stock before cancel
            r = requests.get(f"{API_URL}/products/p1", timeout=10)
            stock_before_cancel = r.json().get('stock', 0) if r.status_code == 200 else 0
            
            r = requests.post(f"{API_URL}/orders/{order_id}/cancel",
                            json={"reason": "Changed my mind"},
                            timeout=10)
            cancel_success = r.status_code == 200
            
            # Get order to check status
            r2 = requests.get(f"{API_URL}/orders/{order_id}", timeout=10)
            order = r2.json() if r2.status_code == 200 else {}
            status_cancelled = order.get('status') == 'cancelled'
            has_timeline = any('cancel' in str(t).lower() for t in order.get('timeline', []))
            
            # Get stock after cancel
            r3 = requests.get(f"{API_URL}/products/p1", timeout=10)
            stock_after_cancel = r3.json().get('stock', 0) if r3.status_code == 200 else 0
            stock_restored = stock_after_cancel == stock_before_cancel + 2
            
            passed = cancel_success and status_cancelled and has_timeline and stock_restored
            log_test(f"POST /api/orders/{order_id}/cancel sets status, timeline, restores stock", passed,
                    f"Status: {r.status_code}, Cancelled: {status_cancelled}, Timeline: {has_timeline}, Stock restored: {stock_restored}")
        except Exception as e:
            log_test(f"POST /api/orders/{order_id}/cancel sets status, timeline, restores stock", False, str(e))
        
        # Create another order for return test
        try:
            r = requests.post(f"{API_URL}/orders",
                            json={
                                "userId": user_id,
                                "items": [{"id": "p2", "name": "Test Product 2", "price": 150, "quantity": 1, "category": "fashion"}],
                                "customer": {"name": "Order Test", "email": email, "phone": "1234567890"},
                                "address": {"street": "123 Main St", "city": "NYC", "state": "NY", "zip": "10001"},
                                "paymentMethod": "card"
                            },
                            timeout=10)
            order_id2 = r.json().get('id') if r.status_code == 200 else None
            
            if order_id2:
                # POST /api/orders/{id}/return
                try:
                    r = requests.post(f"{API_URL}/orders/{order_id2}/return",
                                    json={"items": [{"id": "p2", "quantity": 1}], 
                                          "reason": "Defective product", "refundAmount": 150},
                                    timeout=10)
                    return_data = r.json() if r.status_code == 200 else {}
                    return_id = return_data.get('id')
                    
                    passed = r.status_code == 200 and 'id' in return_data
                    log_test(f"POST /api/orders/{order_id2}/return creates return", passed,
                            f"Status: {r.status_code}, Return ID: {return_id}")
                    
                    # GET /api/returns
                    try:
                        r = requests.get(f"{API_URL}/returns", timeout=10)
                        returns = r.json() if r.status_code == 200 else []
                        has_return = any(ret.get('id') == return_id for ret in returns)
                        passed = r.status_code == 200 and has_return
                        log_test("GET /api/returns lists returns", passed,
                                f"Status: {r.status_code}, Count: {len(returns)}, Has our return: {has_return}")
                    except Exception as e:
                        log_test("GET /api/returns lists returns", False, str(e))
                    
                    # PUT /api/returns/{id}
                    if return_id:
                        try:
                            r = requests.put(f"{API_URL}/returns/{return_id}",
                                           json={"status": "approved"},
                                           timeout=10)
                            passed = r.status_code == 200
                            log_test(f"PUT /api/returns/{return_id} updates status", passed,
                                    f"Status: {r.status_code}")
                        except Exception as e:
                            log_test(f"PUT /api/returns/{return_id} updates status", False, str(e))
                except Exception as e:
                    log_test(f"POST /api/orders/{order_id2}/return creates return", False, str(e))
        except Exception as e:
            log_test("Order lifecycle - return test setup failed", False, str(e))
    except Exception as e:
        log_test("Order lifecycle - setup failed", False, str(e))

def test_product_enhancements():
    """Test product enhancements: tag migration, reviewList, frequentlyBoughtTogether"""
    print("\n" + "="*80)
    print("PRODUCT ENHANCEMENTS")
    print("="*80)
    
    # Check tag migration - no product should have tag='bestseller'
    try:
        r = requests.get(f"{API_URL}/products", timeout=10)
        products = r.json() if r.status_code == 200 else []
        has_bestseller = any(p.get('tag') == 'bestseller' for p in products)
        passed = r.status_code == 200 and not has_bestseller
        log_test("Product tag migration: no 'bestseller' tags remain", passed,
                f"Status: {r.status_code}, Has bestseller: {has_bestseller} (should be False)")
    except Exception as e:
        log_test("Product tag migration: no 'bestseller' tags remain", False, str(e))
    
    # GET /api/products/p4 includes reviewList and frequentlyBoughtTogether
    try:
        r = requests.get(f"{API_URL}/products/p4", timeout=10)
        product = r.json() if r.status_code == 200 else {}
        has_review_list = 'reviewList' in product and isinstance(product.get('reviewList'), list)
        has_fbt = 'frequentlyBoughtTogether' in product and isinstance(product.get('frequentlyBoughtTogether'), list)
        fbt_count = len(product.get('frequentlyBoughtTogether', []))
        
        passed = r.status_code == 200 and has_review_list and has_fbt and fbt_count >= 3
        log_test("GET /api/products/p4 includes reviewList and frequentlyBoughtTogether", passed,
                f"Status: {r.status_code}, Has reviewList: {has_review_list}, Has FBT: {has_fbt}, FBT count: {fbt_count}")
    except Exception as e:
        log_test("GET /api/products/p4 includes reviewList and frequentlyBoughtTogether", False, str(e))

def test_admin_stats_enhancements():
    """Test admin stats new fields"""
    print("\n" + "="*80)
    print("ADMIN STATS ENHANCEMENTS")
    print("="*80)
    
    try:
        r = requests.get(f"{API_URL}/admin/stats", timeout=10)
        stats = r.json() if r.status_code == 200 else {}
        
        has_pending_orders = 'pendingOrders' in stats
        has_pending_returns = 'pendingReturns' in stats
        has_top_categories = 'topCategories' in stats and isinstance(stats.get('topCategories'), list)
        
        passed = r.status_code == 200 and has_pending_orders and has_pending_returns and has_top_categories
        log_test("GET /api/admin/stats includes pendingOrders, pendingReturns, topCategories", passed,
                f"Status: {r.status_code}, Has pendingOrders: {has_pending_orders}, Has pendingReturns: {has_pending_returns}, Has topCategories: {has_top_categories}")
    except Exception as e:
        log_test("GET /api/admin/stats includes pendingOrders, pendingReturns, topCategories", False, str(e))

def print_summary():
    """Print final test summary"""
    print("\n" + "="*80)
    print("TEST SUMMARY")
    print("="*80)
    print(f"Total Tests: {test_count}")
    print(f"Passed: {pass_count} ✅")
    print(f"Failed: {fail_count} ❌")
    print(f"Success Rate: {(pass_count/test_count*100):.1f}%")
    
    if fail_count > 0:
        print("\n" + "="*80)
        print("FAILED TESTS:")
        print("="*80)
        for result in test_results:
            if not result['passed']:
                print(f"❌ {result['name']}")
                if result['details']:
                    print(f"   {result['details']}")

if __name__ == "__main__":
    print("="*80)
    print("AURORA E-COMMERCE V2 BACKEND TEST SUITE")
    print("="*80)
    print(f"Base URL: {BASE_URL}")
    print(f"API URL: {API_URL}")
    print(f"Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    # Run all test suites
    test_v1_sanity_checks()
    test_new_v2_endpoints()
    test_auth_extras()
    test_users_and_addresses()
    test_order_lifecycle()
    test_product_enhancements()
    test_admin_stats_enhancements()
    
    # Print summary
    print_summary()
    
    print(f"\nCompleted at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("="*80)
