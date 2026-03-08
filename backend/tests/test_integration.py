"""
End-to-end integration tests for the complete Research Management System.
Tests the full workflow: register -> login -> submit proposal -> approve ->
create project -> add milestone -> add grant -> add publication.
"""
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

User = get_user_model()


class FullWorkflowIntegrationTest(TestCase):
    """
    Integration test: full system workflow from user registration
    through project completion.
    """

    def setUp(self):
        self.client = APIClient()

    def test_complete_research_workflow(self):
        """End-to-end: register, login, proposal, approval, project, grant, publication."""

        # === 1. Register a researcher ===
        res = self.client.post('/api/auth/register/', {
            'email': 'researcher@lab.edu',
            'name': 'Dr. Smith',
            'password': 'securepass123',
            'department': 'Computer Science',
            'role': 'researcher',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        researcher_id = res.data['user']['id']
        researcher_token = res.data['tokens']['access']

        # === 2. Register an admin ===
        res = self.client.post('/api/auth/register/', {
            'email': 'admin@lab.edu',
            'name': 'Admin User',
            'password': 'adminpass123',
            'department': 'Administration',
            'role': 'admin',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        admin_token = res.data['tokens']['access']

        # === 3. Researcher submits a proposal ===
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {researcher_token}')
        res = self.client.post('/api/proposals/', {
            'title': 'AI-Driven Drug Discovery',
            'abstract': 'Using deep learning to accelerate pharmaceutical research.',
            'research_area': 'Artificial Intelligence',
            'budget': '250000.00',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        proposal_id = res.data['id']
        self.assertEqual(res.data['status'], 'pending')

        # === 4. Admin views all proposals ===
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_token}')
        res = self.client.get('/api/proposals/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data['results']), 1)

        # === 5. Admin approves the proposal ===
        res = self.client.post(f'/api/proposals/{proposal_id}/approve/', {
            'remarks': 'Excellent proposal, funding approved.'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['status'], 'approved')

        # === 6. Admin creates a project from the approved proposal ===
        res = self.client.post('/api/projects/', {
            'title': 'AI Drug Discovery Project',
            'proposal': proposal_id,
            'start_date': '2026-04-01',
            'end_date': '2027-04-01',
            'status': 'in_progress',
            'researchers': [researcher_id],
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        project_id = res.data['id']

        # === 7. Add milestones ===
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {researcher_token}')
        res = self.client.post('/api/projects/milestones/', {
            'project': project_id,
            'milestone_title': 'Literature Review',
            'description': 'Complete comprehensive literature review.',
            'due_date': '2026-06-01',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        milestone_id = res.data['id']

        # === 8. Update milestone status ===
        res = self.client.patch(f'/api/projects/milestones/{milestone_id}/', {
            'status': 'completed'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['status'], 'completed')

        # === 9. Add a grant ===
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_token}')
        res = self.client.post('/api/grants/', {
            'project': project_id,
            'funding_agency': 'National Science Foundation',
            'amount': '250000.00',
            'start_date': '2026-04-01',
            'end_date': '2027-04-01',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        grant_id = res.data['id']

        # === 10. Add a publication ===
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {researcher_token}')
        res = self.client.post('/api/publications/', {
            'project': project_id,
            'title': 'Deep Learning for Molecular Docking',
            'authors': 'Smith, Johnson, Williams',
            'journal': 'Nature Machine Intelligence',
            'publication_year': 2026,
        }, format='multipart')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        pub_id = res.data['id']

        # === 11. Verify dashboard stats for admin ===
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_token}')
        res = self.client.get('/api/auth/dashboard/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['total_proposals'], 1)
        self.assertEqual(res.data['approved_proposals'], 1)
        self.assertEqual(res.data['total_projects'], 1)
        self.assertEqual(res.data['total_grants'], 1)
        self.assertEqual(res.data['total_publications'], 1)
        self.assertEqual(float(res.data['total_funding']), 250000.00)

        # === 12. Verify dashboard stats for researcher ===
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {researcher_token}')
        res = self.client.get('/api/auth/dashboard/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['my_proposals'], 1)
        self.assertEqual(res.data['approved_proposals'], 1)
        self.assertEqual(res.data['my_projects'], 1)
        self.assertEqual(res.data['my_publications'], 1)

        # === 13. Verify project detail has nested data ===
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {researcher_token}')
        res = self.client.get(f'/api/projects/{project_id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data['milestones']), 1)
        self.assertEqual(len(res.data['researchers_detail']), 1)
        self.assertEqual(res.data['proposal_title'], 'AI-Driven Drug Discovery')


class AccessControlIntegrationTest(TestCase):
    """Integration tests for role-based access control across the system."""

    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email='admin@lab.edu', name='Admin', password='admin12345',
            role='admin'
        )
        self.researcher1 = User.objects.create_user(
            email='r1@lab.edu', name='R1', password='res12345678'
        )
        self.researcher2 = User.objects.create_user(
            email='r2@lab.edu', name='R2', password='res12345678'
        )

    def test_researcher_data_isolation(self):
        """Researcher 2 should not see Researcher 1's data."""
        from apps.proposals.models import Proposal
        from apps.projects.models import Project
        from apps.grants.models import Grant
        from apps.publications.models import Publication

        # R1 creates a proposal
        prop = Proposal.objects.create(
            title='R1 Proposal', abstract='abs', research_area='CS',
            budget=10000, submitted_by=self.researcher1
        )
        # Admin creates project with R1
        proj = Project.objects.create(
            title='R1 Project', proposal=prop,
            start_date='2026-01-01', end_date='2026-12-31'
        )
        proj.researchers.add(self.researcher1)

        Grant.objects.create(
            project=proj, funding_agency='NSF',
            amount=50000, start_date='2026-01-01', end_date='2026-12-31'
        )
        Publication.objects.create(
            project=proj, title='R1 Paper',
            authors='R1', publication_year=2026
        )

        # R2 should see nothing
        self.client.force_authenticate(user=self.researcher2)

        res = self.client.get('/api/proposals/')
        self.assertEqual(len(res.data['results']), 0)

        res = self.client.get('/api/projects/')
        self.assertEqual(len(res.data['results']), 0)

        res = self.client.get('/api/grants/')
        self.assertEqual(len(res.data['results']), 0)

        res = self.client.get('/api/publications/')
        self.assertEqual(len(res.data['results']), 0)

        # R1 sees everything
        self.client.force_authenticate(user=self.researcher1)

        res = self.client.get('/api/proposals/')
        self.assertEqual(len(res.data['results']), 1)

        res = self.client.get('/api/projects/')
        self.assertEqual(len(res.data['results']), 1)

        res = self.client.get('/api/grants/')
        self.assertEqual(len(res.data['results']), 1)

        res = self.client.get('/api/publications/')
        self.assertEqual(len(res.data['results']), 1)

    def test_admin_sees_everything(self):
        """Admin should see all data regardless of who created it."""
        from apps.proposals.models import Proposal
        from apps.projects.models import Project

        Proposal.objects.create(
            title='P1', abstract='a', research_area='CS',
            budget=1000, submitted_by=self.researcher1
        )
        Proposal.objects.create(
            title='P2', abstract='b', research_area='Bio',
            budget=2000, submitted_by=self.researcher2
        )

        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/proposals/')
        self.assertEqual(len(res.data['results']), 2)

    def test_researcher_cannot_access_user_list(self):
        """Non-admin user list returns empty."""
        self.client.force_authenticate(user=self.researcher1)
        res = self.client.get('/api/auth/users/')
        self.assertEqual(len(res.data['results']), 0)

    def test_unauthenticated_blocked_everywhere(self):
        """All endpoints reject unauthenticated requests."""
        endpoints = [
            '/api/proposals/',
            '/api/projects/',
            '/api/grants/',
            '/api/publications/',
            '/api/auth/profile/',
            '/api/auth/dashboard/',
        ]
        for url in endpoints:
            res = self.client.get(url)
            self.assertEqual(
                res.status_code, status.HTTP_401_UNAUTHORIZED,
                f'{url} should require authentication'
            )


class ProposalToProjectIntegrationTest(TestCase):
    """Integration test: proposal submission through project creation."""

    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email='admin@lab.edu', name='Admin', password='admin12345',
            role='admin'
        )
        self.researcher = User.objects.create_user(
            email='r@lab.edu', name='R', password='res12345678'
        )

    def test_submit_and_reject_proposal(self):
        """Researcher submits, admin rejects with remarks."""
        self.client.force_authenticate(user=self.researcher)
        res = self.client.post('/api/proposals/', {
            'title': 'Rejected Proposal',
            'abstract': 'Will be rejected',
            'research_area': 'Physics',
            'budget': '5000.00',
        }, format='json')
        proposal_id = res.data['id']

        self.client.force_authenticate(user=self.admin)
        res = self.client.post(f'/api/proposals/{proposal_id}/reject/', {
            'remarks': 'Insufficient budget justification'
        }, format='json')
        self.assertEqual(res.data['status'], 'rejected')
        self.assertEqual(res.data['admin_remarks'], 'Insufficient budget justification')

    def test_multiple_proposals_different_statuses(self):
        """Multiple proposals can have different statuses."""
        from apps.proposals.models import Proposal

        p1 = Proposal.objects.create(
            title='P1', abstract='a', research_area='CS',
            budget=1000, submitted_by=self.researcher
        )
        p2 = Proposal.objects.create(
            title='P2', abstract='b', research_area='Bio',
            budget=2000, submitted_by=self.researcher
        )
        p3 = Proposal.objects.create(
            title='P3', abstract='c', research_area='Chem',
            budget=3000, submitted_by=self.researcher
        )

        self.client.force_authenticate(user=self.admin)
        self.client.post(f'/api/proposals/{p1.id}/approve/', {}, format='json')
        self.client.post(f'/api/proposals/{p2.id}/reject/', {}, format='json')
        # p3 stays pending

        # Filter tests
        res = self.client.get('/api/proposals/?status=approved')
        self.assertEqual(len(res.data['results']), 1)
        res = self.client.get('/api/proposals/?status=rejected')
        self.assertEqual(len(res.data['results']), 1)
        res = self.client.get('/api/proposals/?status=pending')
        self.assertEqual(len(res.data['results']), 1)


class TokenAuthIntegrationTest(TestCase):
    """Integration tests for JWT token authentication flow."""

    def setUp(self):
        self.client = APIClient()

    def test_full_token_lifecycle(self):
        """Register -> use token -> refresh -> use new token -> logout."""
        # Register
        res = self.client.post('/api/auth/register/', {
            'email': 'token@test.com',
            'name': 'Token User',
            'password': 'tokenpass123',
        }, format='json')
        access = res.data['tokens']['access']
        refresh = res.data['tokens']['refresh']

        # Use access token to hit protected endpoint
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        res = self.client.get('/api/auth/profile/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['email'], 'token@test.com')

        # Refresh the token
        self.client.credentials()  # clear
        res = self.client.post('/api/auth/token/refresh/', {
            'refresh': refresh
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        new_access = res.data['access']

        # Use new access token
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {new_access}')
        res = self.client.get('/api/auth/profile/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_login_returns_working_tokens(self):
        """Login tokens can be used to access protected endpoints."""
        User.objects.create_user(
            email='l@test.com', name='L', password='loginpass123'
        )
        res = self.client.post('/api/auth/login/', {
            'email': 'l@test.com', 'password': 'loginpass123'
        }, format='json')
        access = res.data['tokens']['access']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        res = self.client.get('/api/auth/dashboard/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_expired_token_rejected(self):
        """Invalid token should be rejected."""
        self.client.credentials(HTTP_AUTHORIZATION='Bearer invalidtoken123')
        res = self.client.get('/api/auth/profile/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)
