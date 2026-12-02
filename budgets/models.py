
from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator


class Budget(models.Model):

    CATEGORIES = [
        ("FOOD", "Food"),
        ("SHOPPING", "Shopping"),
        ("TRAVEL", "Travel"),
        ("BILLS", "Bills"),
        ("HEALTH", "Health"),
        ("EDUCATION", "Education"),
        ("ENTERTAINMENT", "Entertainment"),
        ("RENT", "Rent"),
        ("OTHER", "Other"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="budgets"
    )

    category = models.CharField(
        max_length=20,
        choices=CATEGORIES
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(0.01)]
    )

    month = models.PositiveSmallIntegerField()
    year = models.PositiveSmallIntegerField()

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-year", "-month", "category"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "category", "month", "year"],
                name="unique_user_category_month_budget"
            )
        ]

    def __str__(self):
        return f"{self.category} - {self.amount} - {self.month}/{self.year}"
