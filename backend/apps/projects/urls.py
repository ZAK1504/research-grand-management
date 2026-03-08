from django.urls import path
from . import views

urlpatterns = [
    path('', views.ProjectListCreateView.as_view(), name='project-list-create'),
    path('<int:pk>/', views.ProjectDetailView.as_view(), name='project-detail'),
    path('milestones/', views.MilestoneListCreateView.as_view(), name='milestone-list-create'),
    path('milestones/<int:pk>/', views.MilestoneDetailView.as_view(), name='milestone-detail'),
]
