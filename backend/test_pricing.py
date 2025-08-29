# Automated Pricing Calculation Test Script

import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def calculate_price(duration_minutes):
    """Copy of pricing function for testing"""
    base_price = 150.0
    
    if duration_minutes < 70:
        return base_price
    
    extra_minutes = duration_minutes - 70
    extra_periods = (extra_minutes // 10) + 1
    extra_charge = extra_periods * 25.0
    
    return base_price + extra_charge

def run_pricing_tests():
    """Run comprehensive pricing tests"""
    
    print("AUTOMATED PRICING CALCULATION TESTS")
    print("=" * 50)
    
    # Test cases: (duration_minutes, expected_price, description)
    test_cases = [
        # Short duration tests (under 70 minutes)
        (0, 150, "0 minutes (immediate end)"),
        (1, 150, "1 minute"),
        (30, 150, "30 minutes"),
        (60, 150, "1 hour"),
        (69, 150, "69 minutes (last minute of base price)"),
        
        # Extended duration tests (70+ minutes)
        (70, 175, "70 minutes (first extra block)"),
        (75, 175, "75 minutes (within first extra block)"),
        (79, 175, "79 minutes (last minute of first extra block)"),
        (80, 200, "80 minutes (second extra block)"),
        (85, 200, "85 minutes (within second extra block)"),
        (89, 200, "89 minutes (last minute of second extra block)"),
        (90, 225, "90 minutes (third extra block)"),
        (95, 225, "95 minutes (within third extra block)"),
        (99, 225, "99 minutes (last minute of third extra block)"),
        (100, 250, "100 minutes (fourth extra block)"),
        (105, 250, "105 minutes (within fourth extra block)"),
        (109, 250, "109 minutes (last minute of fourth extra block)"),
        (110, 275, "110 minutes (fifth extra block)"),
        (120, 300, "120 minutes (2 hours - sixth extra block)"),
        (130, 325, "130 minutes (seventh extra block)"),
        (140, 350, "140 minutes (eighth extra block)"),
        (150, 375, "150 minutes (2.5 hours - ninth extra block)"),
        (160, 400, "160 minutes (tenth extra block)"),
        (170, 425, "170 minutes (eleventh extra block)"),
        (180, 450, "180 minutes (3 hours - twelfth extra block)"),
    ]
    
    passed_tests = 0
    failed_tests = 0
    
    for duration, expected, description in test_cases:
        actual = calculate_price(duration)
        status = "✅ PASS" if actual == expected else "❌ FAIL"
        
        if actual == expected:
            passed_tests += 1
        else:
            failed_tests += 1
        
        print(f"{status} | {duration:3d} min | Expected: ₱{expected:6.2f} | Got: ₱{actual:6.2f} | {description}")
    
    print("=" * 50)
    print(f"TEST RESULTS:")
    print(f"Passed: {passed_tests}")
    print(f"Failed: {failed_tests}")
    print(f"Success Rate: {(passed_tests/(passed_tests+failed_tests)*100):.1f}%")
    
    if failed_tests == 0:
        print("ALL TESTS PASSED!")
    else:
        print("SOME TESTS FAILED - Check pricing logic!")
    
    return failed_tests == 0

def test_edge_cases():
    """Test edge cases and boundary conditions"""

    print("\nEDGE CASE TESTING")
    print("=" * 30)
    
    edge_cases = [
        (69.99, "69.99 minutes (fractional)"),
        (70.01, "70.01 minutes (fractional)"),
        (79.99, "79.99 minutes (fractional)"),
        (80.01, "80.01 minutes (fractional)"),
    ]
    
    for duration, description in edge_cases:
        # Convert to integer minutes for your current function
        duration_int = int(duration)
        actual = calculate_price(duration_int)
        print(f"{duration:6.2f} min -> {duration_int:3d} min | ₱{actual:6.2f} | {description}")

def performance_test():
    """Test performance with many calculations"""
    
    print("\nPERFORMANCE TEST")
    print("=" * 20)
    
    import time
    
    start_time = time.time()
    
    # Test 10,000 calculations
    for i in range(10000):
        calculate_price(i % 200)  # Test durations 0-199 minutes
    
    end_time = time.time()
    duration = end_time - start_time
    
    print(f"10,000 calculations completed in {duration:.4f} seconds")
    print(f"Average: {(duration/10000)*1000:.6f} ms per calculation")

if __name__ == "__main__":
    # Run all tests
    success = run_pricing_tests()
    test_edge_cases()
    performance_test()
    
    sys.exit(0 if success else 1)