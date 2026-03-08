import json
from datetime import date, timedelta
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.proposals.models import Proposal
from apps.projects.models import Project, Milestone
from apps.grants.models import Grant
from apps.publications.models import Publication

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed database with sample data'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database...')

        # Create admin
        admin, _ = User.objects.get_or_create(
            email='admin@research.edu',
            defaults={
                'name': 'System Admin',
                'department': 'Administration',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
            }
        )
        admin.set_password('admin123456')
        admin.save()

        # Create researchers
        researchers = []
        researcher_data = [
            ('Dr. Alice Johnson', 'alice@research.edu', 'Computer Science'),
            ('Dr. Bob Smith', 'bob@research.edu', 'Physics'),
            ('Dr. Carol Williams', 'carol@research.edu', 'Biology'),
            ('Dr. David Brown', 'david@research.edu', 'Mathematics'),
            ('Dr. Emily Davis', 'emily@research.edu', 'Chemistry'),
        ]
        for name, email, dept in researcher_data:
            user, _ = User.objects.get_or_create(
                email=email,
                defaults={
                    'name': name,
                    'department': dept,
                    'role': 'researcher',
                }
            )
            user.set_password('password123')
            user.save()
            researchers.append(user)

        # Create proposals
        proposals_data = [
            {
                'title': 'Machine Learning for Drug Discovery',
                'abstract': 'This research aims to leverage deep learning techniques for accelerating the drug discovery pipeline.',
                'research_area': 'Artificial Intelligence',
                'budget': 150000,
                'submitted_by': researchers[0],
                'status': 'approved',
            },
            {
                'title': 'Quantum Computing Applications in Cryptography',
                'abstract': 'Exploring the implications of quantum computing on modern cryptographic systems.',
                'research_area': 'Quantum Physics',
                'budget': 200000,
                'submitted_by': researchers[1],
                'status': 'approved',
            },
            {
                'title': 'CRISPR Gene Editing for Disease Resistance',
                'abstract': 'Using CRISPR-Cas9 to develop disease-resistant crop varieties.',
                'research_area': 'Biotechnology',
                'budget': 180000,
                'submitted_by': researchers[2],
                'status': 'pending',
            },
            {
                'title': 'Topological Data Analysis in Network Science',
                'abstract': 'Applying topological methods to analyze large-scale network structures.',
                'research_area': 'Applied Mathematics',
                'budget': 90000,
                'submitted_by': researchers[3],
                'status': 'approved',
            },
            {
                'title': 'Green Chemistry for Sustainable Manufacturing',
                'abstract': 'Developing environmentally friendly chemical processes for industrial applications.',
                'research_area': 'Green Chemistry',
                'budget': 120000,
                'submitted_by': researchers[4],
                'status': 'rejected',
                'admin_remarks': 'Budget needs revision. Please resubmit with updated cost breakdown.',
            },
            {
                'title': 'Federated Learning for Privacy-Preserving AI',
                'abstract': 'Investigating federated learning architectures that maintain data privacy.',
                'research_area': 'Artificial Intelligence',
                'budget': 175000,
                'submitted_by': researchers[0],
                'status': 'pending',
            },
        ]

        proposals = []
        for pd in proposals_data:
            proposal, _ = Proposal.objects.get_or_create(
                title=pd['title'],
                defaults=pd
            )
            proposals.append(proposal)

        # Create projects for approved proposals
        approved = [p for p in proposals if p.status == 'approved']
        today = date.today()
        projects = []
        for i, proposal in enumerate(approved):
            proj, _ = Project.objects.get_or_create(
                title=f"Project: {proposal.title}",
                defaults={
                    'proposal': proposal,
                    'start_date': today - timedelta(days=90 * (i + 1)),
                    'end_date': today + timedelta(days=365 - 90 * i),
                    'status': ['in_progress', 'in_progress', 'not_started'][i % 3],
                }
            )
            proj.researchers.add(proposal.submitted_by)
            if i < len(researchers) - 1:
                proj.researchers.add(researchers[i + 1])
            projects.append(proj)

        # Create milestones
        milestone_templates = [
            ('Literature Review', 'Complete comprehensive literature survey', 30),
            ('Methodology Design', 'Design research methodology and experiments', 90),
            ('Data Collection', 'Gather and preprocess research data', 150),
            ('Analysis & Results', 'Analyze data and compile results', 240),
            ('Paper Writing', 'Write and submit research paper', 300),
        ]
        for proj in projects:
            for title, desc, days_offset in milestone_templates:
                Milestone.objects.get_or_create(
                    project=proj,
                    milestone_title=title,
                    defaults={
                        'description': desc,
                        'due_date': proj.start_date + timedelta(days=days_offset),
                        'status': 'completed' if days_offset < 90 else 'pending',
                    }
                )

        # Create grants
        grant_data = [
            ('National Science Foundation', 120000),
            ('Department of Energy', 180000),
            ('NIH Research Grant', 75000),
        ]
        for i, proj in enumerate(projects):
            agency, amount = grant_data[i % len(grant_data)]
            Grant.objects.get_or_create(
                project=proj,
                funding_agency=agency,
                defaults={
                    'amount': amount,
                    'start_date': proj.start_date,
                    'end_date': proj.end_date,
                }
            )

        # Create publications
        pub_data = [
            {
                'title': 'Deep Learning Approaches for Molecular Property Prediction',
                'authors': 'A. Johnson, B. Smith',
                'journal': 'Nature Machine Intelligence',
                'publication_year': 2025,
            },
            {
                'title': 'Quantum-Resistant Encryption Protocols',
                'authors': 'B. Smith, D. Brown',
                'journal': 'Physical Review Letters',
                'publication_year': 2025,
            },
            {
                'title': 'Persistent Homology in Complex Networks',
                'authors': 'D. Brown, A. Johnson',
                'journal': 'Journal of Applied Mathematics',
                'publication_year': 2026,
            },
        ]
        for i, pd in enumerate(pub_data):
            if i < len(projects):
                Publication.objects.get_or_create(
                    title=pd['title'],
                    defaults={
                        'project': projects[i],
                        **pd,
                    }
                )

        self.stdout.write(self.style.SUCCESS(
            f'Seeded: {User.objects.count()} users, '
            f'{Proposal.objects.count()} proposals, '
            f'{Project.objects.count()} projects, '
            f'{Grant.objects.count()} grants, '
            f'{Milestone.objects.count()} milestones, '
            f'{Publication.objects.count()} publications'
        ))
