
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    TransactionViewSet,
    RecurringTransactionViewSet,
)

router = DefaultRouter()

router.register(
    "transactions",
    TransactionViewSet,
    basename="transactions"
)

router.register(
    "recurring-transactions",
    RecurringTransactionViewSet,
    basename="recurring-transactions"
)

urlpatterns = [
    path("", include(router.urls)),
]
