from django.urls import path
from . import views

urlpatterns = [
    path('', views.GrantListCreateView.as_view(), name='grant-list-create'),
    path('<int:pk>/', views.GrantDetailView.as_view(), name='grant-detail'),
]
