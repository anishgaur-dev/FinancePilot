
from decimal import Decimal

from django.db.models import Sum
from django.utils import timezone

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.decorators import action

from .models import Budget
from .serializers import BudgetSerializer
from transactions.models import Transaction


class BudgetViewSet(viewsets.ModelViewSet):
    serializer_class = BudgetSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Budget.objects.filter(user=self.request.user)

        month = self.request.query_params.get("month")
        year = self.request.query_params.get("year")

        if month:
            queryset = queryset.filter(month=month)

        if year:
            queryset = queryset.filter(year=year)

        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def calculate_spent(self, budget):
        spent = Transaction.objects.filter(
            user=self.request.user,
            transaction_type="EXPENSE",
            category=budget.category,
            date__month=budget.month,
            date__year=budget.year,
        ).aggregate(total=Sum("amount"))["total"]

        return spent or Decimal("0.00")

    def get_budget_status(self, budget, spent):
        percentage = (
            (spent / budget.amount) * 100
            if budget.amount > 0
            else Decimal("0.00")
        )

        if percentage >= 100:
            status = "EXCEEDED"
            message = "You have exceeded this budget."
        elif percentage >= 80:
            status = "WARNING"
            message = "You have used 80% or more of this budget."
        else:
            status = "NORMAL"
            message = "Your spending is within the budget."

        return {
            "status": status,
            "message": message,
            "percentage_used": round(percentage, 2),
        }

    @action(detail=True, methods=["get"])
    def progress(self, request, pk=None):
        budget = self.get_object()

        spent = self.calculate_spent(budget)
        remaining = budget.amount - spent
        status_data = self.get_budget_status(budget, spent)

        return Response({
            "category": budget.category,
            "budget_amount": budget.amount,
            "spent": spent,
            "remaining": remaining,
            "percentage_used": status_data["percentage_used"],
            "is_over_budget": spent > budget.amount,
            "status": status_data["status"],
            "message": status_data["message"],
        })

    @action(detail=False, methods=["get"])
    def alerts(self, request):
        today = timezone.localdate()

        month = request.query_params.get("month", today.month)
        year = request.query_params.get("year", today.year)

        budgets = Budget.objects.filter(
            user=request.user,
            month=month,
            year=year,
        )

        alerts = []

        for budget in budgets:
            spent = self.calculate_spent(budget)
            status_data = self.get_budget_status(budget, spent)

            if status_data["status"] != "NORMAL":
                alerts.append({
                    "budget_id": budget.id,
                    "category": budget.category,
                    "budget_amount": budget.amount,
                    "spent": spent,
                    "remaining": budget.amount - spent,
                    "percentage_used": status_data["percentage_used"],
                    "status": status_data["status"],
                    "message": status_data["message"],
                })

        return Response({
            "month": int(month),
            "year": int(year),
            "alert_count": len(alerts),
            "alerts": alerts,
        })
