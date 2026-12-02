from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),

    path("api/accounts/", include("accounts.urls")),
    path("api/", include("transactions.urls")),
    path("api/dashboard/", include("dashboard.urls")),
    path("api/", include("budgets.urls")),
    path("api/", include("savings_goals.urls")),
    path("api/reports/", include("reports.urls")),
]