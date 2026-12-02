
from datetime import date
from dateutil.relativedelta import relativedelta

from django.db.models import Sum
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from transactions.models import Transaction


class AnalyticsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = date.today()

        # Get the first day of the month, six months ago
        start_month = today.replace(day=1) - relativedelta(months=5)

        transactions = Transaction.objects.filter(
            user=request.user,
            date__gte=start_month,
            date__lte=today
        )

        monthly_data = []

        for i in range(6):
            month_date = start_month + relativedelta(months=i)

            month_transactions = transactions.filter(
                date__year=month_date.year,
                date__month=month_date.month
            )

            income = month_transactions.filter(
                transaction_type="INCOME"
            ).aggregate(total=Sum("amount"))["total"] or 0

            expenses = month_transactions.filter(
                transaction_type="EXPENSE"
            ).aggregate(total=Sum("amount"))["total"] or 0

            monthly_data.append({
                "month": month_date.strftime("%b %Y"),
                "income": float(income),
                "expenses": float(expenses),
                "savings": float(income - expenses)
            })

        # Expense breakdown by category
        category_data = (
            transactions.filter(transaction_type="EXPENSE")
            .values("category")
            .annotate(total=Sum("amount"))
            .order_by("-total")
        )

        categories = [
            {
                "category": item["category"],
                "amount": float(item["total"])
            }
            for item in category_data
        ]

        # ---------------------------------
        # SMART SPENDING INSIGHTS
        # ---------------------------------

        total_income = sum(item["income"] for item in monthly_data)
        total_expenses = sum(item["expenses"] for item in monthly_data)
        total_savings = total_income - total_expenses

        savings_rate = (
            (total_savings / total_income) * 100
            if total_income > 0
            else 0
        )

        average_monthly_expenses = total_expenses / 6

        insights = []

        # Insight 1: Overall spending analysis
        if total_income == 0 and total_expenses == 0:
            insights.append({
                "type": "info",
                "title": "Start tracking your finances",
                "message": "Add your income and expenses to receive personalised financial insights."
            })

        elif total_income == 0:
            insights.append({
                "type": "warning",
                "title": "No income recorded",
                "message": "You have recorded expenses but no income in the selected six-month period. Add your income to understand your financial position."
            })

        elif total_expenses > total_income:
            insights.append({
                "type": "warning",
                "title": "Expenses exceed income",
                "message": f"Your expenses are higher than your income by ₹{total_expenses - total_income:,.2f}. Review your spending and consider reducing non-essential expenses."
            })

        else:
            insights.append({
                "type": "success",
                "title": "Positive financial balance",
                "message": f"You have saved ₹{total_savings:,.2f} over the last six months."
            })

        # Insight 2: Savings rate
        if total_income > 0:
            if savings_rate >= 20:
                insights.append({
                    "type": "success",
                    "title": "Healthy savings rate",
                    "message": f"Your savings rate is {savings_rate:.1f}%. Keep maintaining this saving habit."
                })
            elif savings_rate >= 0:
                insights.append({
                    "type": "info",
                    "title": "Improve your savings rate",
                    "message": f"Your savings rate is {savings_rate:.1f}%. Consider setting a monthly savings target of at least 20% of your income."
                })
            else:
                insights.append({
                    "type": "warning",
                    "title": "Negative savings rate",
                    "message": "Your expenses are higher than your income. Review your monthly spending and identify areas to reduce costs."
                })

        # Insight 3: Highest spending category
        if categories:
            highest_category = categories[0]

            insights.append({
                "type": "info",
                "title": "Highest spending category",
                "message": f"{highest_category['category']} is your highest expense category at ₹{highest_category['amount']:,.2f} over the last six months."
            })

            # Suggest a possible reduction target
            possible_saving = highest_category["amount"] * 0.10

            insights.append({
                "type": "success",
                "title": "Potential savings opportunity",
                "message": f"Reducing spending in {highest_category['category']} by 10% could save approximately ₹{possible_saving:,.2f} over the same period."
            })

        # Insight 4: Average monthly expenses
        if total_expenses > 0:
            insights.append({
                "type": "info",
                "title": "Average monthly expenses",
                "message": f"You spend an average of ₹{average_monthly_expenses:,.2f} per month across the six-month reporting period."
            })

        # Insight 5: Compare the two latest completed months
        # Exclude the current month because it may be incomplete.
        completed_months = monthly_data[:-1]

        if len(completed_months) >= 2:
            previous_month = completed_months[-2]
            latest_month = completed_months[-1]

            previous_expenses = previous_month["expenses"]
            latest_expenses = latest_month["expenses"]

            if previous_expenses > 0:
                change = (
                    (latest_expenses - previous_expenses)
                    / previous_expenses
                ) * 100

                if change > 0:
                    insights.append({
                        "type": "warning",
                        "title": "Expenses increased",
                        "message": f"Your expenses increased by {change:.1f}% from {previous_month['month']} to {latest_month['month']}."
                    })

                elif change < 0:
                    insights.append({
                        "type": "success",
                        "title": "Expenses decreased",
                        "message": f"Your expenses decreased by {abs(change):.1f}% from {previous_month['month']} to {latest_month['month']}."
                    })

                else:
                    insights.append({
                        "type": "info",
                        "title": "Stable spending",
                        "message": "Your expenses remained unchanged compared with the previous completed month."
                    })

            elif latest_expenses > 0:
                insights.append({
                    "type": "info",
                    "title": "New spending recorded",
                    "message": f"You recorded expenses in {latest_month['month']}, while no expenses were recorded in {previous_month['month']}."
                })

        # Final API response
        return Response({
            "monthly_trends": monthly_data,
            "expense_categories": categories,
            "spending_insights": {
                "total_income": round(total_income, 2),
                "total_expenses": round(total_expenses, 2),
                "total_savings": round(total_savings, 2),
                "savings_rate": round(savings_rate, 2),
                "average_monthly_expenses": round(
                    average_monthly_expenses, 2
                ),
                "insights": insights
            }
        })
