from django.urls import path
from .views import MonthlyReportView, MonthlyReportPDFView

urlpatterns = [
    path("monthly/", MonthlyReportView.as_view(), name="monthly-report"),
    path("monthly/pdf/", MonthlyReportPDFView.as_view(), name="monthly-report-pdf"),
]