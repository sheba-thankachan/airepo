import unittest
from chatbot import SupportChatbot

class TestSupportChatbot(unittest.TestCase):
    def setUp(self):
        self.bot = SupportChatbot()
        self.session_id = "test-session-123"

    def test_empty_message(self):
        # Test empty input
        result = self.bot.get_response(self.session_id, "   ")
        self.assertIn("error", result)
        self.assertEqual(result["error"], "Message cannot be empty.")

    def test_invalid_type(self):
        # Test invalid type
        result = self.bot.get_response(self.session_id, None)
        self.assertIn("error", result)
        self.assertEqual(result["error"], "Message must be a string.")

    def test_greetings(self):
        # Test greeting detection
        result = self.bot.get_response(self.session_id, "Hello there!")
        self.assertNotIn("error", result)
        self.assertIn("Hello!", result["response"])

    def test_unsupported_query(self):
        # Test graceful fallback for unsupported query
        result = self.bot.get_response(self.session_id, "What is the weather like in London?")
        self.assertNotIn("error", result)
        self.assertIn("only answer questions related to our products", result["response"])

    def test_general_fallback(self):
        # Test general fallback
        result = self.bot.get_response(self.session_id, "abracadabra")
        self.assertNotIn("error", result)
        self.assertIn("contact our support team at support@example.com", result["response"])

    def test_contextual_understanding(self):
        # First message: asking for products
        res1 = self.bot.get_response(self.session_id, "What products do you offer?")
        self.assertIn("cloud hosting", res1["response"].lower())
        
        # Second message: follow up asking for price
        res2 = self.bot.get_response(self.session_id, "How much does it cost?")
        self.assertIn("$9.99/month for the basic tier", res2["response"])

        # Another session asking price generally
        res3 = self.bot.get_response("new-session", "What is your pricing?")
        self.assertIn("start at $9.99/month for basic cloud hosting", res3["response"])

    def test_runtime_error_handling(self):
        # Trigger simulated error
        result = self.bot.get_response(self.session_id, "trigger_error")
        self.assertIn("error", result)
        self.assertEqual(result["error"], "An unexpected error occurred while processing your request.")
        self.assertIn("details", result)

    def test_session_history_tracking(self):
        self.bot.get_response(self.session_id, "Hello")
        self.bot.get_response(self.session_id, "Pricing")
        
        # History should have 4 items (user, bot, user, bot)
        history = self.bot.sessions[self.session_id]
        self.assertEqual(len(history), 4)
        self.assertEqual(history[0]["role"], "user")
        self.assertEqual(history[0]["content"], "Hello")
        self.assertEqual(history[1]["role"], "bot")

if __name__ == '__main__':
    unittest.main()
