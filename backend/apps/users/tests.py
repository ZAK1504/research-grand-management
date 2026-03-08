from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

User = get_user_model()


class UserModelTests(TestCase):
    """Unit tests for the User model."""

    def test_create_user(self):
        user = User.objects.create_user(
            email='test@example.com', name='Test User', password='testpass123'
        )
        self.assertEqual(user.email, 'test@example.com')
        self.assertEqual(user.name, 'Test User')
        self.assertEqual(user.role, 'researcher')
        self.assertTrue(user.is_active)
        self.assertFalse(user.is_staff)
        self.assertTrue(user.check_password('testpass123'))

    def test_create_user_email_normalized(self):
        user = User.objects.create_user(
            email='Test@EXAMPLE.COM', name='Test', password='testpass123'
        )
        self.assertEqual(user.email, 'Test@example.com')

    def test_create_user_no_email_raises(self):
        with self.assertRaises(ValueError):
            User.objects.create_user(email='', name='Test', password='test123')

    def test_create_superuser(self):
        user = User.objects.create_superuser(
            email='admin@example.com', name='Admin', password='admin123456'
        )
        self.assertEqual(user.role, 'admin')
        self.assertTrue(user.is_staff)
        self.assertTrue(user.is_superuser)

    def test_user_str(self):
        user = User.objects.create_user(
            email='test@example.com', name='Test User', password='test123'
        )
        self.assertEqual(str(user), 'Test User (test@example.com)')

    def test_email_unique(self):
        User.objects.create_user(email='dup@example.com', name='A', password='pass12345')
        with self.assertRaises(Exception):
            User.objects.create_user(email='dup@example.com', name='B', password='pass12345')

    def test_default_department_blank(self):
        user = User.objects.create_user(
            email='t@example.com', name='T', password='testpass123'
        )
        self.assertEqual(user.department, '')

    def test_user_with_department(self):
        user = User.objects.create_user(
            email='t@example.com', name='T', password='testpass123',
            department='Computer Science'
        )
        self.assertEqual(user.department, 'Computer Science')


class RegisterAPITests(TestCase):
    """Tests for POST /api/auth/register/"""

    def setUp(self):
        self.client = APIClient()
        self.url = '/api/auth/register/'

    def test_register_success(self):
        data = {
            'email': 'new@example.com',
            'name': 'New User',
            'password': 'securepass123',
            'department': 'Physics',
        }
        res = self.client.post(self.url, data, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn('tokens', res.data)
        self.assertIn('access', res.data['tokens'])
        self.assertIn('refresh', res.data['tokens'])
        self.assertEqual(res.data['user']['email'], 'new@example.com')
        self.assertTrue(User.objects.filter(email='new@example.com').exists())

    def test_register_duplicate_email(self):
        User.objects.create_user(email='dup@example.com', name='A', password='pass12345678')
        data = {
            'email': 'dup@example.com',
            'name': 'B',
            'password': 'pass12345678',
        }
        res = self.client.post(self.url, data, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_short_password(self):
        data = {
            'email': 'short@example.com',
            'name': 'Short',
            'password': '1234567',
        }
        res = self.client.post(self.url, data, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_missing_fields(self):
        res = self.client.post(self.url, {}, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_returns_user_data(self):
        data = {
            'email': 'data@example.com',
            'name': 'Data User',
            'password': 'securepass123',
            'role': 'researcher',
        }
        res = self.client.post(self.url, data, format='json')
        self.assertEqual(res.data['user']['name'], 'Data User')
        self.assertEqual(res.data['user']['role'], 'researcher')


class LoginAPITests(TestCase):
    """Tests for POST /api/auth/login/"""

    def setUp(self):
        self.client = APIClient()
        self.url = '/api/auth/login/'
        self.user = User.objects.create_user(
            email='login@example.com', name='Login User', password='testpass123'
        )

    def test_login_success(self):
        res = self.client.post(self.url, {
            'email': 'login@example.com', 'password': 'testpass123'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('tokens', res.data)
        self.assertIn('access', res.data['tokens'])
        self.assertIn('refresh', res.data['tokens'])
        self.assertEqual(res.data['user']['email'], 'login@example.com')

    def test_login_wrong_password(self):
        res = self.client.post(self.url, {
            'email': 'login@example.com', 'password': 'wrongpass'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_nonexistent_user(self):
        res = self.client.post(self.url, {
            'email': 'nope@example.com', 'password': 'testpass123'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_missing_fields(self):
        res = self.client.post(self.url, {}, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)


class LogoutAPITests(TestCase):
    """Tests for POST /api/auth/logout/"""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='out@example.com', name='Logout', password='testpass123'
        )
        login_res = self.client.post('/api/auth/login/', {
            'email': 'out@example.com', 'password': 'testpass123'
        }, format='json')
        self.access = login_res.data['tokens']['access']
        self.refresh = login_res.data['tokens']['refresh']

    def test_logout_success(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.access}')
        res = self.client.post('/api/auth/logout/', {
            'refresh': self.refresh
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_logout_unauthenticated(self):
        res = self.client.post('/api/auth/logout/', {}, format='json')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)


class ProfileAPITests(TestCase):
    """Tests for GET/PATCH /api/auth/profile/"""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='prof@example.com', name='Prof User', password='testpass123',
            department='Biology'
        )
        self.client.force_authenticate(user=self.user)

    def test_get_profile(self):
        res = self.client.get('/api/auth/profile/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['email'], 'prof@example.com')
        self.assertEqual(res.data['department'], 'Biology')

    def test_update_profile(self):
        res = self.client.patch('/api/auth/profile/', {
            'department': 'Chemistry'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertEqual(self.user.department, 'Chemistry')

    def test_profile_unauthenticated(self):
        self.client.force_authenticate(user=None)
        res = self.client.get('/api/auth/profile/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)


class UserListAPITests(TestCase):
    """Tests for GET /api/auth/users/ (admin only)"""

    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email='admin@example.com', name='Admin', password='admin12345',
            role='admin'
        )
        self.researcher = User.objects.create_user(
            email='res@example.com', name='Researcher', password='res12345678'
        )

    def test_admin_can_list_users(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/auth/users/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data['results']), 2)

    def test_researcher_gets_empty_list(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.get('/api/auth/users/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data['results']), 0)

    def test_unauthenticated_denied(self):
        res = self.client.get('/api/auth/users/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)


class DashboardStatsAPITests(TestCase):
    """Tests for GET /api/auth/dashboard/"""

    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email='admin@example.com', name='Admin', password='admin12345',
            role='admin'
        )
        self.researcher = User.objects.create_user(
            email='res@example.com', name='Researcher', password='res12345678'
        )

    def test_admin_dashboard_stats(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/auth/dashboard/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('total_users', res.data)
        self.assertIn('total_proposals', res.data)
        self.assertIn('total_projects', res.data)
        self.assertIn('total_grants', res.data)
        self.assertIn('total_funding', res.data)
        self.assertIn('total_publications', res.data)

    def test_researcher_dashboard_stats(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.get('/api/auth/dashboard/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('my_proposals', res.data)
        self.assertIn('my_projects', res.data)
        self.assertIn('my_publications', res.data)
        self.assertNotIn('total_users', res.data)

    def test_unauthenticated_denied(self):
        res = self.client.get('/api/auth/dashboard/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)


class TokenRefreshTests(TestCase):
    """Tests for POST /api/auth/token/refresh/"""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='tok@example.com', name='Token', password='testpass123'
        )
        login_res = self.client.post('/api/auth/login/', {
            'email': 'tok@example.com', 'password': 'testpass123'
        }, format='json')
        self.refresh = login_res.data['tokens']['refresh']

    def test_refresh_token(self):
        res = self.client.post('/api/auth/token/refresh/', {
            'refresh': self.refresh
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('access', res.data)

    def test_invalid_refresh_token(self):
        res = self.client.post('/api/auth/token/refresh/', {
            'refresh': 'invalidtoken'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)
