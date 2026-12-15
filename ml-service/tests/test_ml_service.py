"""
Automated unit and service tests for the PhishGuard ML Service.
Run from ml-service directory: python -m unittest discover -s tests -v
"""

import os
import sys
import json
import unittest
import joblib
from fastapi import HTTPException

ML_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC_DIR = os.path.join(ML_ROOT, 'src')
if ML_ROOT not in sys.path:
    sys.path.insert(0, ML_ROOT)
if SRC_DIR not in sys.path:
    sys.path.insert(0, SRC_DIR)

from feature_extractor import extract_features_dict, extract_features_vector, FEATURE_NAMES
import main as ml_main


class TestFeatureExtractor(unittest.TestCase):
    def test_feature_count_and_consistency(self):
        url = 'https://www.example.com/login?user=alice'
        feats_dict = extract_features_dict(url)
        feats_vec = extract_features_vector(url)
        self.assertEqual(len(FEATURE_NAMES), 15)
        self.assertEqual(len(feats_dict), 15)
        self.assertEqual(len(feats_vec), 15)
        self.assertEqual(feats_dict['has_https'], 1)
        self.assertGreaterEqual(feats_dict['suspicious_keywords'], 1)

    def test_ip_and_at_symbol_and_shortener_signals(self):
        ip_url = 'http://192.168.1.50/admin@login'
        f_ip = extract_features_dict(ip_url)
        self.assertEqual(f_ip['has_ip_address'], 1)
        self.assertEqual(f_ip['has_at_symbol'], 1)
        self.assertEqual(f_ip['has_https'], 0)

        short_url = 'https://bit.ly/3xPhishTest'
        f_short = extract_features_dict(short_url)
        self.assertEqual(f_short['is_shortened'], 1)


class TestFastAPIMLService(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if os.path.exists(ml_main.MODEL_PATH):
            ml_main.state['model'] = joblib.load(ml_main.MODEL_PATH)
            ml_main.state['ready'] = True
        if os.path.exists(ml_main.METRICS_PATH):
            with open(ml_main.METRICS_PATH, 'r') as f:
                ml_main.state['metrics'] = json.load(f)

    def test_health_endpoint(self):
        data = ml_main.health()
        self.assertEqual(data['status'], 'ONLINE')
        self.assertTrue(data['model_loaded'])

    def test_model_metrics_endpoint(self):
        data = ml_main.get_metrics()
        self.assertIn('model_name', data)
        self.assertIn('accuracy', data)
        self.assertEqual(data['features_count'], 15)

    def test_predict_phishing_and_legitimate(self):
        p_data = ml_main.predict(
            ml_main.URLRequest(url='http://paypal-security-update.account-verify.com/webscr/login.php')
        )
        self.assertEqual(p_data['prediction'], 'PHISHING')
        self.assertEqual(p_data['risk_level'], 'HIGH')
        self.assertIn('explanations', p_data)
        self.assertIn('recommendations', p_data)

        l_data = ml_main.predict(
            ml_main.URLRequest(url='https://en.wikipedia.org/wiki/Phishing')
        )
        self.assertEqual(l_data['prediction'], 'LEGITIMATE')
        self.assertEqual(l_data['risk_level'], 'LOW')

    def test_predict_invalid_url_rejected(self):
        with self.assertRaises(HTTPException) as ctx:
            ml_main.predict(ml_main.URLRequest(url='   '))
        self.assertEqual(ctx.exception.status_code, 400)


if __name__ == '__main__':
    unittest.main()
