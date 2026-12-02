
from decimal import Decimal

from django.shortcuts import get_object_or_404
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import SavingsGoal
from .serializers import SavingsGoalSerializer


class SavingsGoalViewSet(viewsets.ModelViewSet):

    serializer_class = SavingsGoalSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return SavingsGoal.objects.filter(
            user=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["post"])
    def add_savings(self, request, pk=None):

        goal = self.get_object()

        amount = request.data.get("amount")

        if amount is None:
            return Response(
                {"error": "Please provide an amount."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            amount = Decimal(str(amount))
        except Exception:
            return Response(
                {"error": "Enter a valid amount."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not amount.is_finite() or amount <= 0:
            return Response(
                {"error": "Amount must be greater than zero."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if goal.saved_amount + amount > goal.target_amount:
            return Response(
                {"error": "Amount exceeds the remaining goal."},
                status=status.HTTP_400_BAD_REQUEST
            )

        goal.saved_amount += amount

        if goal.saved_amount == goal.target_amount:
            goal.status = "COMPLETED"

        goal.save()

        return Response(
            SavingsGoalSerializer(goal).data,
            status=status.HTTP_200_OK
        )
