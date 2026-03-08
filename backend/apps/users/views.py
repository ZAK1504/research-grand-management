from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate, get_user_model
from django.db.models import Count, Q, Sum

from .serializers import RegisterSerializer, LoginSerializer, UserSerializer
from apps.proposals.models import Proposal
from apps.projects.models import Project
from apps.grants.models import Grant
from apps.publications.models import Publication

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = authenticate(
            email=serializer.validated_data['email'],
            password=serializer.validated_data['password']
        )
        if not user:
            return Response(
                {'error': 'Invalid email or password'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        })


class LogoutView(APIView):
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
        except Exception:
            pass
        return Response({'message': 'Logged out successfully'})


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class UserListView(generics.ListAPIView):
    serializer_class = UserSerializer

    def get_queryset(self):
        if self.request.user.role != 'admin':
            return User.objects.none()
        return User.objects.all().order_by('-created_at')


class DashboardStatsView(APIView):
    def get(self, request):
        user = request.user
        if user.role == 'admin':
            stats = {
                'total_users': User.objects.count(),
                'total_proposals': Proposal.objects.count(),
                'pending_proposals': Proposal.objects.filter(status='pending').count(),
                'approved_proposals': Proposal.objects.filter(status='approved').count(),
                'rejected_proposals': Proposal.objects.filter(status='rejected').count(),
                'total_projects': Project.objects.count(),
                'active_projects': Project.objects.filter(status='in_progress').count(),
                'completed_projects': Project.objects.filter(status='completed').count(),
                'total_grants': Grant.objects.count(),
                'total_funding': Grant.objects.aggregate(total=Sum('amount'))['total'] or 0,
                'total_publications': Publication.objects.count(),
                'proposals_by_status': list(
                    Proposal.objects.values('status')
                    .annotate(count=Count('id'))
                    .order_by('status')
                ),
                'projects_by_status': list(
                    Project.objects.values('status')
                    .annotate(count=Count('id'))
                    .order_by('status')
                ),
                'proposals_by_department': list(
                    Proposal.objects.values('submitted_by__department')
                    .annotate(count=Count('id'))
                    .order_by('-count')[:10]
                ),
                'funding_by_agency': list(
                    Grant.objects.values('funding_agency')
                    .annotate(total=Sum('amount'))
                    .order_by('-total')[:10]
                ),
            }
        else:
            stats = {
                'my_proposals': Proposal.objects.filter(submitted_by=user).count(),
                'pending_proposals': Proposal.objects.filter(submitted_by=user, status='pending').count(),
                'approved_proposals': Proposal.objects.filter(submitted_by=user, status='approved').count(),
                'rejected_proposals': Proposal.objects.filter(submitted_by=user, status='rejected').count(),
                'my_projects': Project.objects.filter(
                    Q(researchers=user) | Q(proposal__submitted_by=user)
                ).distinct().count(),
                'active_projects': Project.objects.filter(
                    Q(researchers=user) | Q(proposal__submitted_by=user),
                    status='in_progress'
                ).distinct().count(),
                'my_grants': Grant.objects.filter(
                    Q(project__researchers=user) | Q(project__proposal__submitted_by=user)
                ).distinct().count(),
                'total_funding': Grant.objects.filter(
                    Q(project__researchers=user) | Q(project__proposal__submitted_by=user)
                ).distinct().aggregate(total=Sum('amount'))['total'] or 0,
                'my_publications': Publication.objects.filter(
                    Q(project__researchers=user) | Q(project__proposal__submitted_by=user)
                ).distinct().count(),
                'proposals_by_status': list(
                    Proposal.objects.filter(submitted_by=user)
                    .values('status')
                    .annotate(count=Count('id'))
                ),
            }
        return Response(stats)
