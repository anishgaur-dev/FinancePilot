
from rest_framework import serializers
from .models import SavingsGoal


class SavingsGoalSerializer(serializers.ModelSerializer):

    remaining_amount = serializers.ReadOnlyField()
    progress_percentage = serializers.ReadOnlyField()

    class Meta:
        model = SavingsGoal

        fields = [
            "id",
            "title",
            "description",
            "target_amount",
            "saved_amount",
            "remaining_amount",
            "progress_percentage",
            "deadline",
            "status",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "remaining_amount",
            "progress_percentage",
            "created_at",
            "updated_at",
        ]

    def validate_target_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Target amount must be greater than zero."
            )
        return value

    def validate_saved_amount(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Saved amount cannot be negative."
            )
        return value

    def validate(self, data):
        target = data.get(
            "target_amount",
            getattr(self.instance, "target_amount", None)
        )

        saved = data.get(
            "saved_amount",
            getattr(self.instance, "saved_amount", 0)
        )

        if target is not None and saved > target:
            raise serializers.ValidationError({
                "saved_amount": "Saved amount cannot exceed target amount."
            })

        return data
