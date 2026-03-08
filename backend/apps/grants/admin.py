from django.contrib import admin
from .models import Grant


@admin.register(Grant)
class GrantAdmin(admin.ModelAdmin):
    list_display = ('funding_agency', 'project', 'amount', 'start_date', 'end_date')
    search_fields = ('funding_agency',)
