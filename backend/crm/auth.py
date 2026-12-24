from rest_framework.authtoken.models import Token
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.decorators import api_view
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle


class LoginView(ObtainAuthToken):
    """Exchange a username and password for an API token."""

    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'login'


@api_view(['POST'])
def logout(request):
    """Revoke the token, so a copy of it stops working too."""
    Token.objects.filter(user=request.user).delete()
    return Response(status=204)


@api_view(['GET'])
def me(request):
    return Response({'username': request.user.get_username()})
