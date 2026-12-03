import unittest
from validator import validate_ai_response

class TestValidator(unittest.TestCase):
    def test_valid_response(self):
        response = "This is a valid AI response containing Python."
        rules = [
            {"type": "not_empty"},
            {"type": "required_keywords", "keywords": ["Python"]},
            {"type": "length", "min": 10, "max": 100}
        ]
        
        result = validate_ai_response(response, rules)
        self.assertEqual(result["validation_status"], "PASS")
        self.assertEqual(result["total_rules"], 3)
        self.assertEqual(result["passed_rules"], 3)
        self.assertEqual(result["failed_rules"], 0)
        self.assertIsNone(result["error_message"])

    def test_empty_response(self):
        response = "   \n  "
        rules = [
            {"type": "not_empty"}
        ]
        
        result = validate_ai_response(response, rules)
        self.assertEqual(result["validation_status"], "FAIL")
        self.assertEqual(result["failed_rules"], 1)
        self.assertEqual(result["validation_details"][0]["error"], "Response is empty or contains only whitespace.")

    def test_missing_keywords(self):
        response = "Hello world!"
        rules = [
            {"type": "required_keywords", "keywords": ["AI", "Python"]}
        ]
        
        result = validate_ai_response(response, rules)
        self.assertEqual(result["validation_status"], "FAIL")
        self.assertEqual(result["failed_rules"], 1)
        self.assertIn("Missing required keywords: AI, Python", result["validation_details"][0]["error"])

    def test_length_validation(self):
        response = "Short"
        rules = [
            {"type": "length", "min": 10}
        ]
        
        result = validate_ai_response(response, rules)
        self.assertEqual(result["validation_status"], "FAIL")
        self.assertEqual(result["failed_rules"], 1)
        self.assertIn("less than minimum length 10", result["validation_details"][0]["error"])
        
        response = "This is way too long for a maximum length of 20 characters."
        rules = [
            {"type": "length", "max": 20}
        ]
        
        result = validate_ai_response(response, rules)
        self.assertEqual(result["validation_status"], "FAIL")
        self.assertIn("greater than maximum length 20", result["validation_details"][0]["error"])

    def test_invalid_input_types(self):
        # Invalid response type
        result = validate_ai_response(123, [])
        self.assertEqual(result["validation_status"], "FAIL")
        self.assertIn("Response must be a string", result["error_message"])
        
        # Invalid rules type
        result = validate_ai_response("valid string", "not a list")
        self.assertEqual(result["validation_status"], "FAIL")
        self.assertIn("Rules must be a list of dictionaries", result["error_message"])
        
        # Invalid rule item
        result = validate_ai_response("valid string", [{"type": "not_empty"}, "invalid rule"])
        self.assertEqual(result["validation_status"], "FAIL")
        self.assertIn("Rule at index 1 is not a dictionary", result["error_message"])

    def test_unsupported_rule_type(self):
        response = "Test"
        rules = [
            {"type": "unknown_rule"}
        ]
        
        result = validate_ai_response(response, rules)
        self.assertEqual(result["validation_status"], "FAIL")
        self.assertEqual(result["failed_rules"], 1)
        self.assertIn("Unsupported rule type", result["validation_details"][0]["error"])

    def test_invalid_rule_configuration(self):
        response = "Test"
        rules = [
            {"type": "required_keywords", "keywords": "not_a_list"}
        ]
        
        result = validate_ai_response(response, rules)
        self.assertEqual(result["validation_status"], "FAIL")
        self.assertEqual(result["failed_rules"], 1)
        self.assertIn("keywords must be a list of strings", result["validation_details"][0]["error"])

if __name__ == '__main__':
    unittest.main()
