import uuid
import re

class SupportChatbot:
    def __init__(self):
        self.sessions = {}

    def _get_history(self, session_id):
        if session_id not in self.sessions:
            self.sessions[session_id] = []
        return self.sessions[session_id]

    def _detect_intent(self, message, history):
        message = message.lower()
        
        # Check greetings
        if re.search(r'\b(hi|hello|hey|greetings)\b', message):
            return "greetings"
            
        # Check products
        if re.search(r'\b(product|products|services|offer)\b', message):
            return "products"
            
        # Check account
        if re.search(r'\b(account|password|login|reset)\b', message):
            return "account"

        # Check follow-up context
        if re.search(r'\b(how much|price|cost|pricing)\b', message):
            for msg in reversed(history):
                if msg["role"] == "bot" and "cloud hosting" in msg["content"].lower():
                    return "pricing_hosting"
                elif msg["role"] == "bot" and "custom ai" in msg["content"].lower():
                    return "pricing_ai"
            return "pricing_general"
        
        if re.search(r'\b(tell me more|details|what else)\b', message):
            for msg in reversed(history):
                if msg["role"] == "bot" and "cloud hosting" in msg["content"].lower():
                    return "products_details"
            return "fallback"
        
        # Unsupported queries (out of scope)
        if re.search(r'\b(weather|capital|sports|movie|actor|president|recipe)\b', message):
            return "unsupported"
            
        return "fallback"

    def _generate_response(self, intent):
        responses = {
            "greetings": "Hello! How can I assist you with our products, services, or your account today?",
            "products": "We offer cloud hosting, data analytics, and custom AI solutions.",
            "products_details": "Our cloud hosting provides 99.9% uptime. Data analytics includes real-time dashboards.",
            "account": "For account issues like password resets, please visit the account settings page or use the 'Forgot Password' link on the login page.",
            "pricing_general": "Our pricing plans start at $9.99/month for basic cloud hosting. Custom AI solutions are priced per project.",
            "pricing_hosting": "Our cloud hosting plans start at $9.99/month for the basic tier and $29.99/month for the pro tier.",
            "pricing_ai": "Custom AI solutions require a consultation, but typically start at $500 per project.",
            "unsupported": "I'm sorry, I am a customer support bot and can only answer questions related to our products, services, and your account.",
            "fallback": "I'm not completely sure how to answer that. Please contact our support team at support@example.com for further assistance."
        }
        return responses.get(intent, responses["fallback"])

    def get_response(self, session_id, message):
        if not isinstance(message, str):
            return {"error": "Message must be a string."}
            
        message = message.strip()
        if not message:
            return {"error": "Message cannot be empty."}

        if not session_id:
            session_id = str(uuid.uuid4())

        history = self._get_history(session_id)
        
        try:
            # Simulate a runtime error for edge case testing
            if message == "trigger_error":
                raise RuntimeError("Simulated internal failure.")

            intent = self._detect_intent(message, history)
            response_text = self._generate_response(intent)
            
            history.append({"role": "user", "content": message})
            history.append({"role": "bot", "content": response_text})
            
            return {
                "response": response_text,
                "session_id": session_id,
                "history": history
            }
        except Exception as e:
            return {
                "error": "An unexpected error occurred while processing your request.",
                "details": str(e)
            }
