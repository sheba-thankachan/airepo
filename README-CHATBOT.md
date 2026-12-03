# AI-Powered Customer Support Chatbot

This is the implementation for Issue #16: Develop an AI-Powered Customer Support Chatbot.

## Features
- **UI Component**: Simple chat interface served via built-in Python HTTP server.
- **Contextual Responses**: Simulates an LLM to answer greetings, product queries, and pricing. Uses conversation history to answer follow-ups.
- **Fallback**: Gracefully handles out-of-scope and unsupported queries.
- **Input Validation**: Prevents sending empty messages (client & server-side).
- **Graceful Errors**: Catches server-side errors and returns structured JSON responses.

## Files
- `chatbot.py`: Core chatbot logic, intent detection, and context/session management.
- `server.py`: Lightweight HTTP server to handle UI serving and JSON POST requests.
- `index.html`: The frontend Chat UI.
- `test_chatbot.py`: Unit tests covering positive, negative, and edge cases.

## How to Run

1. **Start the server**:
   ```bash
   python server.py
   ```
2. **Open in browser**:
   Navigate to `http://localhost:8000` to interact with the chatbot.

## How to Run Tests

Run the test suite using Python's built-in `unittest` module:
```bash
python -m unittest test_chatbot.py
```