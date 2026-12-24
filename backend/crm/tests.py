from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.management import call_command
from rest_framework.test import APITestCase

from .models import Contact, Deal, EmailLog

PASSWORD = 'a-long-test-password'


class CrmTestCase(APITestCase):
    def setUp(self):
        cache.clear()  # login attempts are counted in the cache
        self.user = get_user_model().objects.create_user('ana', password=PASSWORD)

    def sign_in(self):
        r = self.client.post('/api/auth/login/', {'username': 'ana', 'password': PASSWORD})
        self.assertEqual(r.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {r.data['token']}")
        return r.data['token']


class AccessTests(CrmTestCase):
    def test_every_endpoint_refuses_anonymous_requests(self):
        contact = Contact.objects.create(first_name='A', last_name='B', email='a@demo.example')
        for path in ('contacts/', f'contacts/{contact.id}/', 'deals/', 'emaillogs/', 'stats/', 'auth/me/'):
            with self.subTest(path=path):
                self.assertEqual(self.client.get(f'/api/{path}').status_code, 401)

    def test_anonymous_cannot_write_or_delete(self):
        contact = Contact.objects.create(first_name='A', last_name='B', email='a@demo.example')
        url = f'/api/contacts/{contact.id}/'
        self.assertEqual(self.client.delete(url).status_code, 401)
        self.assertEqual(self.client.patch(url, {'first_name': 'X'}).status_code, 401)
        self.assertEqual(self.client.post('/api/contacts/', {}).status_code, 401)
        contact.refresh_from_db()
        self.assertEqual(contact.first_name, 'A')

    def test_wrong_password_is_refused(self):
        r = self.client.post('/api/auth/login/', {'username': 'ana', 'password': 'wrong'})
        self.assertEqual(r.status_code, 400)

    def test_login_attempts_are_limited(self):
        codes = [self.client.post('/api/auth/login/', {'username': 'ana', 'password': 'wrong'}).status_code
                 for _ in range(11)]
        self.assertEqual(codes[-1], 429)

    def test_logout_revokes_the_token(self):
        self.sign_in()
        self.assertEqual(self.client.get('/api/auth/me/').data, {'username': 'ana'})
        self.assertEqual(self.client.post('/api/auth/logout/').status_code, 204)
        self.assertEqual(self.client.get('/api/auth/me/').status_code, 401)


class CrmApiTests(CrmTestCase):
    def setUp(self):
        super().setUp()
        self.sign_in()

    def test_contact_lifecycle(self):
        r = self.client.post('/api/contacts/', {'first_name': 'Elena', 'last_name': 'Vargas', 'email': 'e@demo.example'})
        self.assertEqual(r.status_code, 201)
        url = f"/api/contacts/{r.data['id']}/"
        self.assertEqual(self.client.patch(url, {'status': 'customer'}).data['status'], 'customer')
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertFalse(Contact.objects.exists())

    def test_duplicate_email_is_refused(self):
        body = {'first_name': 'A', 'last_name': 'B', 'email': 'same@demo.example'}
        self.client.post('/api/contacts/', body)
        self.assertEqual(self.client.post('/api/contacts/', body).status_code, 400)

    def test_search_and_status_filter_work_together(self):
        Contact.objects.create(first_name='Elena', last_name='V', email='1@demo.example', status='lead')
        Contact.objects.create(first_name='Elena', last_name='W', email='2@demo.example', status='customer')
        r = self.client.get('/api/contacts/', {'search': 'elena', 'status': 'lead'})
        self.assertEqual([c['last_name'] for c in r.data], ['V'])

    def test_stats_split_open_and_won_value(self):
        Deal.objects.create(title='Open', value=100, stage='proposal')
        Deal.objects.create(title='Won', value=250, stage='closed_won')
        Deal.objects.create(title='Lost', value=999, stage='closed_lost')
        deals = self.client.get('/api/stats/').data['deals']
        self.assertEqual((deals['pipeline_value'], deals['won_value'], deals['open']), (100.0, 250.0, 1))

    def test_demo_data_is_added_only_once(self):
        call_command('seed_demo', verbosity=0)
        before = (Contact.objects.count(), Deal.objects.count(), EmailLog.objects.count())
        call_command('seed_demo', verbosity=0)
        self.assertEqual(before, (Contact.objects.count(), Deal.objects.count(), EmailLog.objects.count()))
