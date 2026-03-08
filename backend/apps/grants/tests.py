from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from .models import Grant
from apps.proposals.models import Proposal
from apps.projects.models import Project

User = get_user_model()


class GrantModelTests(TestCase):
    """Unit tests for the Grant model."""

    def setUp(self):
        self.user = User.objects.create_user(
            email='r@example.com', name='R', password='testpass123'
        )
        self.proposal = Proposal.objects.create(
            title='Prop', abstract='abs', research_area='CS',
            budget=10000, submitted_by=self.user
        )
        self.project = Project.objects.create(
            title='P', proposal=self.proposal,
            start_date='2026-01-01', end_date='2026-12-31'
        )

    def test_create_grant(self):
        g = Grant.objects.create(
            project=self.project, funding_agency='NSF',
            amount=100000.00, start_date='2026-01-01', end_date='2026-12-31'
        )
        self.assertEqual(g.funding_agency, 'NSF')
        self.assertEqual(float(g.amount), 100000.00)

    def test_grant_str(self):
        g = Grant.objects.create(
            project=self.project, funding_agency='NIH',
            amount=50000, start_date='2026-01-01', end_date='2026-12-31'
        )
        self.assertEqual(str(g), 'NIH - P')

    def test_grant_ordering(self):
        g1 = Grant.objects.create(
            project=self.project, funding_agency='First',
            amount=100, start_date='2026-01-01', end_date='2026-06-30'
        )
        g2 = Grant.objects.create(
            project=self.project, funding_agency='Second',
            amount=200, start_date='2026-07-01', end_date='2026-12-31'
        )
        grants = list(Grant.objects.all())
        self.assertEqual(grants[0], g2)  # newest first


class GrantListCreateAPITests(TestCase):
    """Tests for GET/POST /api/grants/"""

    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email='admin@example.com', name='Admin', password='admin12345',
            role='admin'
        )
        self.researcher = User.objects.create_user(
            email='res@example.com', name='Researcher', password='res12345678'
        )
        self.other = User.objects.create_user(
            email='other@example.com', name='Other', password='other12345'
        )
        self.proposal = Proposal.objects.create(
            title='Prop', abstract='abs', research_area='CS',
            budget=10000, submitted_by=self.researcher
        )
        self.project = Project.objects.create(
            title='P', proposal=self.proposal,
            start_date='2026-01-01', end_date='2026-12-31'
        )
        self.project.researchers.add(self.researcher)
        self.grant = Grant.objects.create(
            project=self.project, funding_agency='NSF',
            amount=100000, start_date='2026-01-01', end_date='2026-12-31'
        )

    def test_admin_sees_all_grants(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/grants/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data['results']), 1)

    def test_researcher_sees_own_grants(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.get('/api/grants/')
        self.assertEqual(len(res.data['results']), 1)

    def test_other_sees_no_grants(self):
        self.client.force_authenticate(user=self.other)
        res = self.client.get('/api/grants/')
        self.assertEqual(len(res.data['results']), 0)

    def test_create_grant(self):
        self.client.force_authenticate(user=self.admin)
        data = {
            'project': self.project.id,
            'funding_agency': 'NIH',
            'amount': '50000.00',
            'start_date': '2026-03-01',
            'end_date': '2027-03-01',
        }
        res = self.client.post('/api/grants/', data, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['funding_agency'], 'NIH')

    def test_search_grants(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/grants/?search=NSF')
        self.assertEqual(len(res.data['results']), 1)
        res = self.client.get('/api/grants/?search=nonexistent')
        self.assertEqual(len(res.data['results']), 0)

    def test_unauthenticated_denied(self):
        res = self.client.get('/api/grants/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_missing_fields(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.post('/api/grants/', {}, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)


class GrantDetailAPITests(TestCase):
    """Tests for GET/PATCH/DELETE /api/grants/{id}/"""

    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email='admin@example.com', name='Admin', password='admin12345',
            role='admin'
        )
        self.researcher = User.objects.create_user(
            email='res@example.com', name='Researcher', password='res12345678'
        )
        self.other = User.objects.create_user(
            email='other@example.com', name='Other', password='other12345'
        )
        self.proposal = Proposal.objects.create(
            title='Prop', abstract='abs', research_area='CS',
            budget=10000, submitted_by=self.researcher
        )
        self.project = Project.objects.create(
            title='P', proposal=self.proposal,
            start_date='2026-01-01', end_date='2026-12-31'
        )
        self.project.researchers.add(self.researcher)
        self.grant = Grant.objects.create(
            project=self.project, funding_agency='NSF',
            amount=100000, start_date='2026-01-01', end_date='2026-12-31'
        )

    def test_retrieve_grant(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.get(f'/api/grants/{self.grant.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['funding_agency'], 'NSF')
        self.assertIn('project_title', res.data)

    def test_admin_retrieve(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get(f'/api/grants/{self.grant.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_other_cannot_access(self):
        self.client.force_authenticate(user=self.other)
        res = self.client.get(f'/api/grants/{self.grant.id}/')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_update_grant(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.patch(f'/api/grants/{self.grant.id}/', {
            'amount': '200000.00'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.grant.refresh_from_db()
        self.assertEqual(float(self.grant.amount), 200000.00)

    def test_delete_grant(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.delete(f'/api/grants/{self.grant.id}/')
        self.assertEqual(res.status_code, status.HTTP_204_NO_CONTENT)
