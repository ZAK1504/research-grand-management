from django.db import models


class Grant(models.Model):
    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.CASCADE,
        related_name='grants'
    )
    funding_agency = models.CharField(max_length=500)
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    start_date = models.DateField()
    end_date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        app_label = 'grants'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.funding_agency} - {self.project.title}"
