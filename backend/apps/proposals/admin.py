from django.contrib import admin
from .models import Proposal


@admin.register(Proposal)
class ProposalAdmin(admin.ModelAdmin):
    list_display = ('title', 'submitted_by', 'research_area', 'budget', 'status', 'submission_date')
    list_filter = ('status', 'research_area')
    search_fields = ('title', 'abstract')
