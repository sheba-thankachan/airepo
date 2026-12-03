import json
import os
from http.server import SimpleHTTPRequestHandler, HTTPServer
from chatbot import SupportChatbot

chatbot = SupportChatbot()

class ChatHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/':
            self.path = '/index.html'
        elif self.path not in ['/index.html']:
            self.send_error(404, "File not found")
            return
            
        try:
            with open(os.path.join(os.path.dirname(__file__), self.path.lstrip('/')), 'rb') as f:
                content = f.read()
                self.send_response(200)
                self.send_header('Content-type', 'text/html')
                self.end_headers()
                self.wfile.write(content)
        except FileNotFoundError:
            self.send_error(404, "File not found")

    def do_POST(self):
        if self.path == '/chat':
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                session_id = data.get('session_id')
                message = data.get('message')
                
                result = chatbot.get_response(session_id, message)
                
                self.send_response(200 if 'error' not in result else 400)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps(result).encode('utf-8'))
                
            except json.JSONDecodeError:
                self.send_response(400)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Invalid JSON"}).encode('utf-8'))
        else:
            self.send_error(404, "Endpoint not found")

def run(port=8000):
    server_address = ('', port)
    httpd = HTTPServer(server_address, ChatHandler)
    print(f"Starting chat server on port {port}...")
    httpd.serve_forever()

if __name__ == '__main__':
    run()
