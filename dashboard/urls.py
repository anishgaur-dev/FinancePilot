
from django.urls import path

from .views import DashboardView
from .analytics import AnalyticsView

urlpatterns = [
    path("", DashboardView.as_view(), name="dashboard"),
    path("analytics/", AnalyticsView.as_view(), name="analytics"),
]
