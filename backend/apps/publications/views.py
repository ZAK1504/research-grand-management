from rest_framework import generics
from rest_framework.parsers import MultiPartParser, FormParser
from django.db.models import Q

from .models import Publication
from .serializers import PublicationSerializer


class PublicationListCreateView(generics.ListCreateAPIView):
    serializer_class = PublicationSerializer
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        user = self.request.user
        qs = Publication.objects.select_related('project')
        if user.role != 'admin':
            qs = qs.filter(
                Q(project__researchers=user) | Q(project__proposal__submitted_by=user)
            ).distinct()

        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(title__icontains=search)
        project_id = self.request.query_params.get('project')
        if project_id:
            qs = qs.filter(project_id=project_id)
        return qs


class PublicationDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PublicationSerializer
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Publication.objects.all()
        return Publication.objects.filter(
            Q(project__researchers=user) | Q(project__proposal__submitted_by=user)
        ).distinct()
