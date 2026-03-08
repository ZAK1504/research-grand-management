import tempfile
from django.test import TestCase
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient
from rest_framework import status
from .models import Publication
from apps.proposals.models import Proposal
from apps.projects.models import Project

User = get_user_model()


class PublicationModelTests(TestCase):
    """Unit tests for the Publication model."""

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

    def test_create_publication(self):
        pub = Publication.objects.create(
            project=self.project, title='A Novel Approach',
            authors='Smith, Jones', publication_year=2026
        )
        self.assertEqual(pub.title, 'A Novel Approach')
        self.assertEqual(pub.journal, '')
        self.assertIsNone(pub.file_upload.name if pub.file_upload else None)

    def test_publication_str(self):
        pub = Publication.objects.create(
            project=self.project, title='My Paper',
            authors='Author', publication_year=2026
        )
        self.assertEqual(str(pub), 'My Paper')

    def test_publication_with_journal(self):
        pub = Publication.objects.create(
            project=self.project, title='Paper',
            authors='Author', journal='Nature', publication_year=2026
        )
        self.assertEqual(pub.journal, 'Nature')


class PublicationListCreateAPITests(TestCase):
    """Tests for GET/POST /api/publications/"""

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
        self.pub = Publication.objects.create(
            project=self.project, title='Existing Paper',
            authors='Author A', publication_year=2026
        )

    def test_admin_sees_all_publications(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/publications/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data['results']), 1)

    def test_researcher_sees_own(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.get('/api/publications/')
        self.assertEqual(len(res.data['results']), 1)

    def test_other_sees_nothing(self):
        self.client.force_authenticate(user=self.other)
        res = self.client.get('/api/publications/')
        self.assertEqual(len(res.data['results']), 0)

    def test_create_publication(self):
        self.client.force_authenticate(user=self.researcher)
        data = {
            'project': self.project.id,
            'title': 'New Paper',
            'authors': 'Smith, Jones',
            'journal': 'Science',
            'publication_year': 2026,
        }
        res = self.client.post('/api/publications/', data, format='multipart')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['title'], 'New Paper')
        self.assertEqual(res.data['journal'], 'Science')

    def test_create_with_file(self):
        self.client.force_authenticate(user=self.researcher)
        test_file = SimpleUploadedFile(
            'test.pdf', b'%PDF-1.4 test content', content_type='application/pdf'
        )
        data = {
            'project': self.project.id,
            'title': 'Paper With File',
            'authors': 'Author',
            'publication_year': 2026,
            'file_upload': test_file,
        }
        res = self.client.post('/api/publications/', data, format='multipart')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIsNotNone(res.data['file_upload'])

    def test_search_publications(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get('/api/publications/?search=Existing')
        self.assertEqual(len(res.data['results']), 1)
        res = self.client.get('/api/publications/?search=nope')
        self.assertEqual(len(res.data['results']), 0)

    def test_filter_by_project(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get(f'/api/publications/?project={self.project.id}')
        self.assertEqual(len(res.data['results']), 1)

    def test_unauthenticated_denied(self):
        res = self.client.get('/api/publications/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)


class PublicationDetailAPITests(TestCase):
    """Tests for GET/PATCH/DELETE /api/publications/{id}/"""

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
        self.pub = Publication.objects.create(
            project=self.project, title='Detail Paper',
            authors='Author', publication_year=2026
        )

    def test_retrieve_publication(self):
        self.client.force_authenticate(user=self.researcher)
        res = self.client.get(f'/api/publications/{self.pub.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['title'], 'Detail Paper')
        self.assertIn('project_title', res.data)

    def test_admin_retrieve(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.get(f'/api/publications/{self.pub.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_other_cannot_access(self):
        self.client.force_authenticate(user=self.other)
        res = self.client.get(f'/api/publications/{self.pub.id}/')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_update_publication(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.patch(f'/api/publications/{self.pub.id}/', {
            'title': 'Updated Paper'
        }, format='multipart')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.pub.refresh_from_db()
        self.assertEqual(self.pub.title, 'Updated Paper')

    def test_delete_publication(self):
        self.client.force_authenticate(user=self.admin)
        res = self.client.delete(f'/api/publications/{self.pub.id}/')
        self.assertEqual(res.status_code, status.HTTP_204_NO_CONTENT)
