import os
from django.db import models


def publication_upload_path(instance, filename):
    safe_name = os.path.basename(filename)
    return f'publications/{instance.project_id}/{safe_name}'


class Publication(models.Model):
    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.CASCADE,
        related_name='publications'
    )
    title = models.CharField(max_length=500)
    authors = models.CharField(max_length=1000)
    journal = models.CharField(max_length=500, blank=True, default='')
    publication_year = models.PositiveIntegerField()
    file_upload = models.FileField(upload_to=publication_upload_path, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        app_label = 'publications'
        ordering = ['-publication_year', '-created_at']

    def __str__(self):
        return self.title
