from rest_framework import serializers
from .models import Project, Milestone
from apps.users.serializers import UserSerializer


class MilestoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = Milestone
        fields = [
            'id', 'project', 'milestone_title', 'description',
            'due_date', 'status', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ProjectSerializer(serializers.ModelSerializer):
    researchers_detail = UserSerializer(source='researchers', many=True, read_only=True)
    milestones = MilestoneSerializer(many=True, read_only=True)
    proposal_title = serializers.CharField(source='proposal.title', read_only=True)

    class Meta:
        model = Project
        fields = [
            'id', 'title', 'proposal', 'proposal_title',
            'researchers', 'researchers_detail',
            'start_date', 'end_date', 'status',
            'milestones', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
