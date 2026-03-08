from rest_framework import serializers
from .models import Proposal
from apps.users.serializers import UserSerializer


class ProposalSerializer(serializers.ModelSerializer):
    submitted_by_detail = UserSerializer(source='submitted_by', read_only=True)

    class Meta:
        model = Proposal
        fields = [
            'id', 'title', 'abstract', 'research_area', 'budget',
            'submitted_by', 'submitted_by_detail', 'submission_date',
            'status', 'admin_remarks', 'updated_at'
        ]
        read_only_fields = ['id', 'submitted_by', 'submission_date', 'status', 'admin_remarks', 'updated_at']


class ProposalStatusSerializer(serializers.Serializer):
    remarks = serializers.CharField(required=False, allow_blank=True, default='')
