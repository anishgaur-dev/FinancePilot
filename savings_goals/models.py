
from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator


class SavingsGoal(models.Model):

    STATUS_CHOICES = [
        ("ACTIVE", "Active"),
        ("COMPLETED", "Completed"),
        ("PAUSED", "Paused"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="savings_goals"
    )

    title = models.CharField(max_length=150)

    description = models.TextField(blank=True)

    target_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(0.01)]
    )

    saved_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0.00,
        validators=[MinValueValidator(0)]
    )

    deadline = models.DateField(null=True, blank=True)

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default="ACTIVE"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["deadline", "-created_at"]

    def __str__(self):
        return f"{self.title} - {self.saved_amount}/{self.target_amount}"

    @property
    def remaining_amount(self):
        return max(self.target_amount - self.saved_amount, 0)

    @property
    def progress_percentage(self):
        if self.target_amount <= 0:
            return 0

        return round(
            min((self.saved_amount / self.target_amount) * 100, 100),
            2
        )
