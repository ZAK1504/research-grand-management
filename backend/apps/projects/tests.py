from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from .models import Project, Milestone
from apps.proposals.models import Proposal

User = get_user_model()


class ProjectModelTests(TestCase):
    """Unit tests for Project and Milestone models."""

    def setUp(self):
        self.user = User.objects.create_user(
            email='r@example.com', name='Researcher', password='testpass123'
        )
        self.proposal = Proposal.objects.create(
            title='Prop', abstract='abs', research_area='CS',
            budget=10000, submitted_by=self.user,
        )

    def test_create_project(self):
        proj = Project.objects.create(
            title='Test Project', proposal=self.proposal,
            start_date='2026-01-01', end_date='2026-12-31'
        )
        self.assertEqual(proj.title, 'Test Project')
        self.assertEqual(proj.status, 'not_started')
        self.assertEqual(proj.proposal, self.proposal)

    def test_project_str(self):
        proj = Project.objects.create(
            title='My Project', proposal=self.proposal,
            start_date='2026-01-01', end_date='2026-12-31'
        )
        self.assertEqual(str(proj), 'My Project')

    def test_project_researchers_m2m(self):
        proj = Project.objects.create(
            title='P', proposal=self.proposal,
            start_date='2026-01-01', end_date='2026-12-31'
        )
        proj.researchers.add(self.user)
        self.assertIn(self.user, proj.researchers.all())

    def test_create_milestone(self):
        proj = Project.objects.create(
            title='P', proposal=self.proposal,
            start_date='2026-01-01', end_date='2026-12-31'
        )
        ms = Milestone.objects.create(
            project=proj, milestone_title='MS1',
            description='First milestone', due_date='2026-06-01'
        )
        self.assertEqual(ms.status, 'pending')
        self.assertEqual(ms.project, proj)

    def test_milestone_str(self):
        proj = Project.objects.create(
            title='Cool Project', proposal=self.proposal,
            start_date='2026-01-01', end_date='2026-12-31'
        )
        ms = Milestone.objects.create(
            project=proj, milestone_title='Phase 1', due_date='2026-06-01'
        )
        self.assertEqual(str(ms), 'Phase 1 (Cool Project)')

    def test_milestone_ordering_by_due_date(self):
        proj = Project.objects.create(
            title='P', proposal=self.proposal,
            start_date='2026-01-01', end_date='2026-12-31'
        )
        ms2 = Milestone.objects.create(
            project=proj, milestone_title='Later', due_date='2026-09-01'
        )
        ms1 = Milestone.objects.create(
            project=proj, milestone_title='Earlier', due_date='2026-03-01'
        )
        milestones = list(Milestone.objects.filter(project=proj))
        self.assertEqual(milestones[0], ms1)
        self.assertEqual(milestones[1], ms2)


class ProjectListCreateAPITests(TestCase):
    """Tests for GET/POST /api/projects/"""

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
            budget=10000, submitted_by=self.researcher,
        )
        self.project = Project.objects.create(
            title='Existing Project', proposal=self.proposal,
            start_date='2026-01-01', end_date='2026-12-31'
        )
        self.project.researchers.add(self.researcher)

    def test_admin_sees_all_projects(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/projects/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data['results']), 1)

    def test_researcher_sees_own_projects(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.get('/api/projects/')
        self.assertEqual(len(res.data['results']), 1)

    def test_other_sees_no_projects(self):
        self.client.force_authenticate(user=self.other)
        res = self.client.get('/api/projects/')
        self.assertEqual(len(res.data['results']), 0)

    def test_create_project(self):
        self.client.force_authenticate(user=self.admin)
        data = {
            'title': 'New Project',
            'proposal': self.proposal.id,
            'start_date': '2026-03-01',
            'end_date': '2026-12-31',
            'researchers': [self.researcher.id],
        }
        res = self.client.post('/api/projects/', data, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['title'], 'New Project')

    def test_search_projects(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/projects/?search=Existing')
        self.assertEqual(len(res.data['results']), 1)
        res = self.client.get('/api/projects/?search=nope')
        self.assertEqual(len(res.data['results']), 0)

    def test_filter_by_status(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/projects/?status=not_started')
        self.assertEqual(len(res.data['results']), 1)
        res = self.client.get('/api/projects/?status=completed')
        self.assertEqual(len(res.data['results']), 0)

    def test_unauthenticated_denied(self):
        res = self.client.get('/api/projects/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)


class ProjectDetailAPITests(TestCase):
    """Tests for GET/PATCH/DELETE /api/projects/{id}/"""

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
            title='Detail Project', proposal=self.proposal,
            start_date='2026-01-01', end_date='2026-12-31'
        )
        self.project.researchers.add(self.researcher)

    def test_retrieve_project(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.get(f'/api/projects/{self.project.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['title'], 'Detail Project')
        self.assertIn('milestones', res.data)
        self.assertIn('researchers_detail', res.data)

    def test_admin_retrieve_any(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get(f'/api/projects/{self.project.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_other_cannot_retrieve(self):
        self.client.force_authenticate(user=self.other)
        res = self.client.get(f'/api/projects/{self.project.id}/')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_update_project_status(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.patch(f'/api/projects/{self.project.id}/', {
            'status': 'in_progress'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.project.refresh_from_db()
        self.assertEqual(self.project.status, 'in_progress')

    def test_delete_project(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.delete(f'/api/projects/{self.project.id}/')
        self.assertEqual(res.status_code, status.HTTP_204_NO_CONTENT)


class MilestoneListCreateAPITests(TestCase):
    """Tests for GET/POST /api/projects/milestones/"""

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
            title='Prop', abstract='abs', research_area='CS',
            budget=10000, submitted_by=self.researcher
        )
        self.project = Project.objects.create(
            title='P', proposal=self.proposal,
            start_date='2026-01-01', end_date='2026-12-31'
        )
        self.project.researchers.add(self.researcher)
        self.milestone = Milestone.objects.create(
            project=self.project, milestone_title='MS1', due_date='2026-06-01'
        )

    def test_list_milestones(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/projects/milestones/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data['results']), 1)

    def test_create_milestone(self):
        self.client.force_authenticate(user=self.researcher)
        data = {
            'project': self.project.id,
            'milestone_title': 'MS2',
            'due_date': '2026-09-01',
            'description': 'Second milestone',
        }
        res = self.client.post('/api/projects/milestones/', data, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['milestone_title'], 'MS2')

    def test_filter_by_project(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get(f'/api/projects/milestones/?project={self.project.id}')
        self.assertEqual(len(res.data['results']), 1)


class MilestoneDetailAPITests(TestCase):
    """Tests for GET/PATCH/DELETE /api/projects/milestones/{id}/"""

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
            title='Prop', abstract='abs', research_area='CS',
            budget=10000, submitted_by=self.researcher
        )
        self.project = Project.objects.create(
            title='P', proposal=self.proposal,
            start_date='2026-01-01', end_date='2026-12-31'
        )
        self.project.researchers.add(self.researcher)
        self.milestone = Milestone.objects.create(
            project=self.project, milestone_title='MS1', due_date='2026-06-01'
        )

    def test_retrieve_milestone(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.get(f'/api/projects/milestones/{self.milestone.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['milestone_title'], 'MS1')

    def test_update_milestone_status(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.patch(f'/api/projects/milestones/{self.milestone.id}/', {
            'status': 'in_progress'
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.milestone.refresh_from_db()
        self.assertEqual(self.milestone.status, 'in_progress')

    def test_delete_milestone(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.delete(f'/api/projects/milestones/{self.milestone.id}/')
        self.assertEqual(res.status_code, status.HTTP_204_NO_CONTENT)
