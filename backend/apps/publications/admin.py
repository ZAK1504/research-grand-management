from django.contrib import admin
from .models import Publication


@admin.register(Publication)
class PublicationAdmin(admin.ModelAdmin):
    list_display = ('title', 'project', 'authors', 'journal', 'publication_year')
    search_fields = ('title', 'authors')
    list_filter = ('publication_year',)
