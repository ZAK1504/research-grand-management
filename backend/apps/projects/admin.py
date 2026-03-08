from django.contrib import admin
from .models import Project, Milestone


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('title', 'proposal', 'status', 'start_date', 'end_date')
    list_filter = ('status',)
    search_fields = ('title',)


@admin.register(Milestone)
class MilestoneAdmin(admin.ModelAdmin):
    list_display = ('milestone_title', 'project', 'due_date', 'status')
    list_filter = ('status',)
