from unittest.mock import patch

from django.db import OperationalError
from django.test import TestCase
from django.urls import reverse


class HealthTests(TestCase):
    def test_healthy_database(self):
        response = self.client.get(reverse('health'))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {'status': 'ok'})

    @patch('backend.health.connection.cursor', side_effect=OperationalError('private connection detail'))
    def test_unavailable_database(self, cursor):
        response = self.client.get(reverse('health'))
        cursor.assert_called_once_with()
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json(), {'status': 'unavailable'})
