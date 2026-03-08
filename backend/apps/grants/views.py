from rest_framework import generics
from django.db.models import Q

from .models import Grant
from .serializers import GrantSerializer


class GrantListCreateView(generics.ListCreateAPIView):
    serializer_class = GrantSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Grant.objects.select_related('project')
        if user.role != 'admin':
            qs = qs.filter(
                Q(project__researchers=user) | Q(project__proposal__submitted_by=user)
            ).distinct()

        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(funding_agency__icontains=search)
        return qs


class GrantDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = GrantSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Grant.objects.all()
        return Grant.objects.filter(
            Q(project__researchers=user) | Q(project__proposal__submitted_by=user)
        ).distinct()
