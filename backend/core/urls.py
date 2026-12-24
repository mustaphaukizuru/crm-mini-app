from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from rest_framework.routers import DefaultRouter
from crm.auth import LoginView, logout, me
from crm.views import ContactViewSet, DealViewSet, EmailLogViewSet, stats

router = DefaultRouter()
router.register(r'contacts',  ContactViewSet)
router.register(r'deals',     DealViewSet)
router.register(r'emaillogs', EmailLogViewSet)

def root(request):
    return JsonResponse({
        'status': 'CRM Mini App API is running',
        'endpoints': '/api/'
    })

urlpatterns = [
    path('',      root),
    path('admin/', admin.site.urls),
    path('api/auth/login/',  LoginView.as_view()),
    path('api/auth/logout/', logout),
    path('api/auth/me/',     me),
    path('api/',   include(router.urls)),
    path('api/stats/', stats),
]
