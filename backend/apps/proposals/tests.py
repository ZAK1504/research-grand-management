from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from .models import Proposal

User = get_user_model()


class ProposalModelTests(TestCase):
    """Unit tests for the Proposal model."""

    def setUp(self):
        self.user = User.objects.create_user(
            email='r@example.com', name='Researcher', password='testpass123'
        )

    def test_create_proposal(self):
        p = Proposal.objects.create(
            title='Test Proposal',
            abstract='An abstract',
            research_area='AI',
            budget=50000.00,
            submitted_by=self.user,
        )
        self.assertEqual(p.title, 'Test Proposal')
        self.assertEqual(p.status, 'pending')
        self.assertEqual(p.admin_remarks, '')
        self.assertEqual(p.submitted_by, self.user)

    def test_proposal_str(self):
        p = Proposal.objects.create(
            title='My Proposal', abstract='abs', research_area='Bio',
            budget=1000, submitted_by=self.user,
        )
        self.assertEqual(str(p), 'My Proposal')

    def test_ordering_by_submission_date_desc(self):
        p1 = Proposal.objects.create(
            title='First', abstract='a', research_area='X',
            budget=100, submitted_by=self.user
        )
        p2 = Proposal.objects.create(
            title='Second', abstract='b', research_area='Y',
            budget=200, submitted_by=self.user
        )
        proposals = list(Proposal.objects.all())
        self.assertEqual(proposals[0], p2)
        self.assertEqual(proposals[1], p1)


class ProposalListCreateAPITests(TestCase):
    """Tests for GET/POST /api/proposals/"""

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
            title='Existing', abstract='abs', research_area='CS',
            budget=10000, submitted_by=self.researcher,
        )

    def test_create_proposal(self):
        self.client.force_authenticate(user=self.researcher)
        data = {
            'title': 'New Proposal',
            'abstract': 'New abstract',
            'research_area': 'Physics',
            'budget': '25000.00',
        }
        res = self.client.post('/api/proposals/', data, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['title'], 'New Proposal')
        self.assertEqual(res.data['submitted_by'], self.researcher.id)
        self.assertEqual(res.data['status'], 'pending')

    def test_researcher_sees_own_proposals(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.get('/api/proposals/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data['results']), 1)

    def test_researcher_cannot_see_other_proposals(self):
        self.client.force_authenticate(user=self.other)
        res = self.client.get('/api/proposals/')
        self.assertEqual(len(res.data['results']), 0)

    def test_admin_sees_all_proposals(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/proposals/')
        self.assertEqual(len(res.data['results']), 1)

    def test_unauthenticated_denied(self):
        res = self.client.get('/api/proposals/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_filter_by_status(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/proposals/?status=pending')
        self.assertEqual(len(res.data['results']), 1)
        res = self.client.get('/api/proposals/?status=approved')
        self.assertEqual(len(res.data['results']), 0)

    def test_search_by_title(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/proposals/?search=Existing')
        self.assertEqual(len(res.data['results']), 1)
        res = self.client.get('/api/proposals/?search=Nonexistent')
        self.assertEqual(len(res.data['results']), 0)

    def test_create_missing_fields(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.post('/api/proposals/', {}, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)


class ProposalDetailAPITests(TestCase):
    """Tests for GET/PATCH/DELETE /api/proposals/{id}/"""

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
            title='Detail Proposal', abstract='abs', research_area='CS',
            budget=10000, submitted_by=self.researcher,
        )

    def test_retrieve_own_proposal(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.get(f'/api/proposals/{self.proposal.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['title'], 'Detail Proposal')
        self.assertIn('submitted_by_detail', res.data)

    def test_admin_retrieve_any_proposal(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get(f'/api/proposals/{self.proposal.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_other_cannot_retrieve(self):
        self.client.force_authenticate(user=self.other)
        res = self.client.get(f'/api/proposals/{self.proposal.id}/')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_update_proposal(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.patch(f'/api/proposals/{self.proposal.id}/', {
            'title': 'Updated Title'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.proposal.refresh_from_db()
        self.assertEqual(self.proposal.title, 'Updated Title')

    def test_delete_proposal(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.delete(f'/api/proposals/{self.proposal.id}/')
        self.assertEqual(res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Proposal.objects.filter(id=self.proposal.id).exists())

    def test_nonexistent_proposal_404(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/proposals/9999/')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)


class ProposalApproveRejectAPITests(TestCase):
    """Tests for POST /api/proposals/{id}/approve/ and /reject/"""

    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email='admin@example.com', name='Admin', password='admin12345',
            role='admin'
        )
        self.researcher = User.objects.create_user(
            email='res@example.com', name='Researcher', password='res12345678'
        )
        self.proposal = Proposal.objects.create(
            title='Pending', abstract='abs', research_area='CS',
            budget=10000, submitted_by=self.researcher,
        )

    def test_admin_approve(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.post(f'/api/proposals/{self.proposal.id}/approve/', {
            'remarks': 'Approved!'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.proposal.refresh_from_db()
        self.assertEqual(self.proposal.status, 'approved')
        self.assertEqual(self.proposal.admin_remarks, 'Approved!')

    def test_admin_reject(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.post(f'/api/proposals/{self.proposal.id}/reject/', {
            'remarks': 'Not enough detail'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.proposal.refresh_from_db()
        self.assertEqual(self.proposal.status, 'rejected')

    def test_researcher_cannot_approve(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.post(f'/api/proposals/{self.proposal.id}/approve/', {}, format='json')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_researcher_cannot_reject(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.post(f'/api/proposals/{self.proposal.id}/reject/', {}, format='json')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_approve_nonexistent_proposal(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.post('/api/proposals/9999/approve/', {}, format='json')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_approve_without_remarks(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.post(f'/api/proposals/{self.proposal.id}/approve/', {}, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.proposal.refresh_from_db()
        self.assertEqual(self.proposal.status, 'approved')
        self.assertEqual(self.proposal.admin_remarks, '')

    def test_unauthenticated_cannot_approve(self):
        res = self.client.post(f'/api/proposals/{self.proposal.id}/approve/', {}, format='json')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)
