from rest_framework import serializers
from .models import Grant


class GrantSerializer(serializers.ModelSerializer):
    project_title = serializers.CharField(source='project.title', read_only=True)

    class Meta:
        model = Grant
        fields = [
            'id', 'project', 'project_title', 'funding_agency',
            'amount', 'start_date', 'end_date', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
