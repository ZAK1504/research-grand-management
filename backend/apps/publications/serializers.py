from rest_framework import serializers
from .models import Publication


class PublicationSerializer(serializers.ModelSerializer):
    project_title = serializers.CharField(source='project.title', read_only=True)

    class Meta:
        model = Publication
        fields = [
            'id', 'project', 'project_title', 'title', 'authors',
            'journal', 'publication_year', 'file_upload',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
