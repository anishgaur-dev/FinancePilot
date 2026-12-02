
from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator


class Transaction(models.Model):

    TRANSACTION_TYPES = [
        ("INCOME", "Income"),
        ("EXPENSE", "Expense"),
    ]

    CATEGORIES = [
        ("SALARY", "Salary"),
        ("BUSINESS", "Business"),
        ("INVESTMENT", "Investment"),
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

    PAYMENT_METHODS = [
        ("CASH", "Cash"),
        ("UPI", "UPI"),
        ("CARD", "Debit/Credit Card"),
        ("BANK", "Bank Transfer"),
        ("OTHER", "Other"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="transactions"
    )

    title = models.CharField(max_length=150)

    transaction_type = models.CharField(
        max_length=10,
        choices=TRANSACTION_TYPES
    )

    category = models.CharField(
        max_length=20,
        choices=CATEGORIES,
        default="OTHER"
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(0.01)]
    )

    description = models.TextField(blank=True)

    payment_method = models.CharField(
        max_length=10,
        choices=PAYMENT_METHODS,
        default="OTHER"
    )

    date = models.DateField()

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date", "-created_at"]

    def __str__(self):
        return f"{self.title} - {self.transaction_type} - {self.amount}"


class RecurringTransaction(models.Model):

    FREQUENCIES = [
        ("DAILY", "Daily"),
        ("WEEKLY", "Weekly"),
        ("MONTHLY", "Monthly"),
        ("YEARLY", "Yearly"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="recurring_transactions"
    )

    title = models.CharField(max_length=150)

    transaction_type = models.CharField(
        max_length=10,
        choices=Transaction.TRANSACTION_TYPES
    )

    category = models.CharField(
        max_length=20,
        choices=Transaction.CATEGORIES,
        default="OTHER"
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(0.01)]
    )

    description = models.TextField(blank=True)

    payment_method = models.CharField(
        max_length=10,
        choices=Transaction.PAYMENT_METHODS,
        default="OTHER"
    )

    frequency = models.CharField(
        max_length=10,
        choices=FREQUENCIES,
        default="MONTHLY"
    )

    start_date = models.DateField()

    next_due_date = models.DateField()

    end_date = models.DateField(
        null=True,
        blank=True
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["next_due_date", "title"]

    def __str__(self):
        return f"{self.title} - {self.frequency} - {self.amount}"
