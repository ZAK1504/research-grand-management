from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404

from .models import Proposal
from .serializers import ProposalSerializer, ProposalStatusSerializer


class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


class ProposalListCreateView(generics.ListCreateAPIView):
    serializer_class = ProposalSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Proposal.objects.select_related('submitted_by')
        if user.role == 'admin':
            pass  # admin sees all
        else:
            qs = qs.filter(submitted_by=user)

        # Filtering
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(title__icontains=search)
        return qs

    def perform_create(self, serializer):
        serializer.save(submitted_by=self.request.user)


class ProposalDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProposalSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Proposal.objects.all()
        return Proposal.objects.filter(submitted_by=user)


class ProposalApproveView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        proposal = get_object_or_404(Proposal, pk=pk)
        serializer = ProposalStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        proposal.status = 'approved'
        proposal.admin_remarks = serializer.validated_data.get('remarks', '')
        proposal.save()
        return Response(ProposalSerializer(proposal).data)


class ProposalRejectView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        proposal = get_object_or_404(Proposal, pk=pk)
        serializer = ProposalStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        proposal.status = 'rejected'
        proposal.admin_remarks = serializer.validated_data.get('remarks', '')
        proposal.save()
        return Response(ProposalSerializer(proposal).data)
