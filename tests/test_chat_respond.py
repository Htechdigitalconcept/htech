import importlib.util
import io
import json
import os
import unittest
from pathlib import Path
from unittest.mock import patch

MODULE_PATH = Path(__file__).resolve().parents[1] / "api" / "chat-respond.py"
SPEC = importlib.util.spec_from_file_location("chat_respond", MODULE_PATH)
chat_respond = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(chat_respond)


class GeminiChatEndpointTests(unittest.TestCase):
    def setUp(self):
        chat_respond._RATE_BUCKETS.clear()

    def post(self, payload, headers=None):
        body = json.dumps(payload).encode("utf-8")
        request = object.__new__(chat_respond.handler)
        request.headers = {
            "Origin": "https://htechdc.vercel.app",
            "Host": "htechdc.vercel.app",
            "Content-Type": "application/json",
            "Content-Length": str(len(body)),
            "x-forwarded-for": "203.0.113.20",
        }
        request.headers.update(headers or {})
        request.rfile = io.BytesIO(body)
        request.wfile = io.BytesIO()
        request.status = None
        request.send_response = lambda status: setattr(request, "status", status)
        request.send_header = lambda *_args: None
        request.end_headers = lambda: None
        request.do_POST()
        return request.status, json.loads(request.wfile.getvalue().decode("utf-8"))

    def test_same_origin_and_text_cleaning(self):
        self.assertTrue(chat_respond._same_origin("https://htechdc.vercel.app", "htechdc.vercel.app"))
        self.assertFalse(chat_respond._same_origin("https://attacker.example", "htechdc.vercel.app"))
        self.assertEqual(chat_respond._clean_text("hello\x00\nthere", 20), "hello\nthere")

    def test_grounding_contains_only_public_feed_answer_fields(self):
        grounding = json.loads(chat_respond._load_grounding())
        self.assertEqual(grounding["business"], "Htech Digital Concepts")
        self.assertTrue(grounding["answers"])
        self.assertNotIn("updated", grounding)
        self.assertNotIn("id", grounding["answers"][0])

    def test_missing_key_returns_configuration_status_without_calling_gemini(self):
        with patch.dict(os.environ, {}, clear=True), patch.object(chat_respond, "_gemini_response") as call:
            status, response = self.post({"message": "What does Htech do?"})
        self.assertEqual(status, 503)
        self.assertEqual(response["code"], "gemini_not_configured")
        call.assert_not_called()

    def test_valid_request_returns_grounded_answer(self):
        with patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}, clear=True), patch.object(
            chat_respond, "_gemini_response", return_value="Htech builds WordPress websites."
        ) as call:
            status, response = self.post({
                "message": "What do you build?",
                "context": "small online shop",
                "history": [{"role": "user", "text": "I run a store"}, {"role": "assistant", "text": "How can I help?"}],
            })
        self.assertEqual(status, 200)
        self.assertEqual(response["answer"], "Htech builds WordPress websites.")
        self.assertEqual(response["source"], "gemini-grounded")
        self.assertEqual(call.call_args.args[2], "What do you build?")
        self.assertEqual(len(call.call_args.args[3]), 2)

    def test_cross_origin_and_invalid_requests_are_rejected(self):
        status, _ = self.post({"message": "hello"}, {"Origin": "https://attacker.example"})
        self.assertEqual(status, 403)
        status, _ = self.post({"message": "  "})
        self.assertEqual(status, 400)

    def test_rate_limit_is_enforced(self):
        chat_respond.RATE_MAX_REQUESTS = 1
        with patch.dict(os.environ, {}, clear=True):
            first_status, _ = self.post({"message": "first"})
            second_status, response = self.post({"message": "second"})
        self.assertEqual(first_status, 503)
        self.assertEqual(second_status, 429)
        self.assertEqual(response["code"], "rate_limited")
        chat_respond.RATE_MAX_REQUESTS = 20

    def test_gemini_request_uses_system_grounding_and_server_side_key(self):
        class FakeResponse:
            def __enter__(self):
                return self
            def __exit__(self, *_args):
                return None
            def read(self, _limit):
                return json.dumps({"candidates": [{"content": {"parts": [{"text": "Grounded answer."}]}}]}).encode()

        with patch.object(chat_respond, "urlopen", return_value=FakeResponse()) as request_call:
            answer = chat_respond._gemini_response("private-key", "gemini-2.5-flash", "question", [], "")
        self.assertEqual(answer, "Grounded answer.")
        request = request_call.call_args.args[0]
        self.assertIn("key=private-key", request.full_url)
        payload = json.loads(request.data)
        self.assertIn("only the Htech reference information", payload["systemInstruction"]["parts"][0]["text"])
        self.assertIn("Verified public Htech reference", payload["systemInstruction"]["parts"][0]["text"])


if __name__ == "__main__":
    unittest.main()
