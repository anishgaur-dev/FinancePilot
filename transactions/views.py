
import csv
from datetime import timedelta

from dateutil.relativedelta import relativedelta

from django.http import HttpResponse
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Transaction, RecurringTransaction
from .serializers import (
    TransactionSerializer,
    RecurringTransactionSerializer,
)


class TransactionViewSet(viewsets.ModelViewSet):
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Transaction.objects.filter(user=self.request.user)

        transaction_type = self.request.query_params.get("type")
        category = self.request.query_params.get("category")
        start_date = self.request.query_params.get("start_date")
        end_date = self.request.query_params.get("end_date")
        search = self.request.query_params.get("search")

        if transaction_type:
            queryset = queryset.filter(
                transaction_type__iexact=transaction_type
            )

        if category:
            queryset = queryset.filter(category__iexact=category)

        if start_date:
            queryset = queryset.filter(date__gte=start_date)

        if end_date:
            queryset = queryset.filter(date__lte=end_date)

        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )

        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=["get"], url_path="export")
    def export_csv(self, request):
        transactions = self.get_queryset()

        response = HttpResponse(
            content_type="text/csv; charset=utf-8"
        )

        response["Content-Disposition"] = (
            'attachment; filename="financepilot_transactions.csv"'
        )

        response.write("\ufeff")

        writer = csv.writer(response)

        writer.writerow([
            "ID",
            "Title",
            "Type",
            "Category",
            "Amount",
            "Payment Method",
            "Date",
            "Description",
        ])

        for transaction_item in transactions:
            writer.writerow([
                transaction_item.id,
                transaction_item.title,
                transaction_item.transaction_type,
                transaction_item.category,
                transaction_item.amount,
                transaction_item.payment_method,
                transaction_item.date,
                transaction_item.description,
            ])

        return response


class RecurringTransactionViewSet(viewsets.ModelViewSet):
    serializer_class = RecurringTransactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = RecurringTransaction.objects.filter(
            user=self.request.user
        )

        is_active = self.request.query_params.get("is_active")

        if is_active is not None:
            if is_active.lower() == "true":
                queryset = queryset.filter(is_active=True)
            elif is_active.lower() == "false":
                queryset = queryset.filter(is_active=False)

        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(
        detail=False,
        methods=["post"],
        url_path="generate-due"
    )
    def generate_due(self, request):
        today = timezone.localdate()
        generated_count = 0

        due_rules = self.get_queryset().filter(
            is_active=True,
            next_due_date__lte=today
        )

        for recurring_rule in due_rules:
            with transaction.atomic():
                rule = RecurringTransaction.objects.select_for_update().get(
                    pk=recurring_rule.pk,
                    user=request.user
                )

                if not rule.is_active:
                    continue

                if rule.next_due_date > today:
                    continue

                # Safety limit for very old overdue rules.
                occurrences_processed = 0
                max_occurrences = 500

                while (
                    rule.next_due_date <= today
                    and occurrences_processed < max_occurrences
                ):
                    due_date = rule.next_due_date

                    if rule.end_date and due_date > rule.end_date:
                        rule.is_active = False
                        break

                    Transaction.objects.create(
                        user=rule.user,
                        title=rule.title,
                        transaction_type=rule.transaction_type,
                        category=rule.category,
                        amount=rule.amount,
                        description=rule.description,
                        payment_method=rule.payment_method,
                        date=due_date,
                    )

                    generated_count += 1
                    occurrences_processed += 1

                    if rule.frequency == "DAILY":
                        rule.next_due_date += timedelta(days=1)

                    elif rule.frequency == "WEEKLY":
                        rule.next_due_date += timedelta(weeks=1)

                    elif rule.frequency == "MONTHLY":
                        rule.next_due_date += relativedelta(months=1)

                    elif rule.frequency == "YEARLY":
                        rule.next_due_date += relativedelta(years=1)

                if rule.end_date and rule.next_due_date > rule.end_date:
                    rule.is_active = False

                rule.save(
                    update_fields=[
                        "next_due_date",
                        "is_active",
                        "updated_at",
                    ]
                )

        return Response(
            {
                "message": "Due recurring transactions processed.",
                "generated_count": generated_count,
                "date": str(today),
            },
            status=status.HTTP_200_OK
        )
