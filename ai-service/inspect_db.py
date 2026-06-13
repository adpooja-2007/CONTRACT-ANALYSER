import requests

url = "http://localhost:8000/document/6a2aebd69849a409f86c7ce6/text"
try:
    response = requests.get(url, timeout=5)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text[:200]}...")
except Exception as e:
    print(f"Error calling local port 8000: {e}")
