from decimal import Decimal

from django.db.models import Sum, Q
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from transactions.models import Transaction


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):

        user = request.user
        transactions = Transaction.objects.filter(user=user)

        # All-time income and expenses
        totals = transactions.aggregate(
            total_income=Sum(
                "amount",
                filter=Q(transaction_type="INCOME")
            ),
            total_expenses=Sum(
                "amount",
                filter=Q(transaction_type="EXPENSE")
            )
        )

        total_income = totals["total_income"] or Decimal("0.00")
        total_expenses = totals["total_expenses"] or Decimal("0.00")

        balance = total_income - total_expenses

        savings_rate = (
            (balance / total_income) * 100
            if total_income > 0 else Decimal("0.00")
        )

        # Current month calculations
        today = timezone.localdate()

        monthly_transactions = transactions.filter(
            date__year=today.year,
            date__month=today.month
        )

        monthly_totals = monthly_transactions.aggregate(
            monthly_income=Sum(
                "amount",
                filter=Q(transaction_type="INCOME")
            ),
            monthly_expenses=Sum(
                "amount",
                filter=Q(transaction_type="EXPENSE")
            )
        )

        monthly_income = (
            monthly_totals["monthly_income"] or Decimal("0.00")
        )

        monthly_expenses = (
            monthly_totals["monthly_expenses"] or Decimal("0.00")
        )

        monthly_balance = monthly_income - monthly_expenses

        # Recent five transactions
        recent_transactions = list(
            transactions.values(
                "id",
                "title",
                "transaction_type",
                "category",
                "amount",
                "date"
            )[:5]
        )

        return Response({
            "overview": {
                "total_income": total_income,
                "total_expenses": total_expenses,
                "balance": balance,
                "savings_rate": round(savings_rate, 2)
            },
            "monthly_summary": {
                "month": today.strftime("%B %Y"),
                "income": monthly_income,
                "expenses": monthly_expenses,
                "balance": monthly_balance
            },
            "recent_transactions": recent_transactions
        })