
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import SavingsGoalViewSet

router = DefaultRouter()
router.register(
    "goals",
    SavingsGoalViewSet,
    basename="savings-goals"
)

urlpatterns = [
    path("", include(router.urls)),
]
