from rest_framework import generics
from django.db.models import Q

from .models import Project, Milestone
from .serializers import ProjectSerializer, MilestoneSerializer


class ProjectListCreateView(generics.ListCreateAPIView):
    serializer_class = ProjectSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Project.objects.select_related('proposal').prefetch_related('researchers', 'milestones')
        if user.role != 'admin':
            qs = qs.filter(
                Q(researchers=user) | Q(proposal__submitted_by=user)
            ).distinct()

        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(title__icontains=search)
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs


class ProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProjectSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Project.objects.all()
        return Project.objects.filter(
            Q(researchers=user) | Q(proposal__submitted_by=user)
        ).distinct()


class MilestoneListCreateView(generics.ListCreateAPIView):
    serializer_class = MilestoneSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Milestone.objects.select_related('project')
        if user.role != 'admin':
            qs = qs.filter(
                Q(project__researchers=user) | Q(project__proposal__submitted_by=user)
            ).distinct()

        project_id = self.request.query_params.get('project')
        if project_id:
            qs = qs.filter(project_id=project_id)
        return qs


class MilestoneDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = MilestoneSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Milestone.objects.all()
        return Milestone.objects.filter(
            Q(project__researchers=user) | Q(project__proposal__submitted_by=user)
        ).distinct()
