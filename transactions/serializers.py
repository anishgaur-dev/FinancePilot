 
from rest_framework import serializers
from .models import Transaction, RecurringTransaction


class TransactionSerializer(serializers.ModelSerializer):

    class Meta:
        model = Transaction
        fields = "__all__"
        read_only_fields = [
            "id",
            "user",
            "created_at",
            "updated_at",
        ]

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Amount must be greater than zero."
            )

        return value


class RecurringTransactionSerializer(serializers.ModelSerializer):

    class Meta:
        model = RecurringTransaction
        fields = "__all__"
        read_only_fields = [
            "id",
            "user",
            "created_at",
            "updated_at",
        ]

    def validate(self, data):
        start_date = data.get(
            "start_date",
            getattr(self.instance, "start_date", None)
        )

        next_due_date = data.get(
            "next_due_date",
            getattr(self.instance, "next_due_date", None)
        )

        end_date = data.get(
            "end_date",
            getattr(self.instance, "end_date", None)
        )

        if start_date and next_due_date:
            if next_due_date < start_date:
                raise serializers.ValidationError({
                    "next_due_date":
                    "Next due date cannot be before the start date."
                })

        if start_date and end_date:
            if end_date < start_date:
                raise serializers.ValidationError({
                    "end_date":
                    "End date cannot be before the start date."
                })

        if end_date and next_due_date:
            if next_due_date > end_date:
                raise serializers.ValidationError({
                    "next_due_date":
                    "Next due date cannot be after the end date."
                })

        return data
