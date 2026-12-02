
from datetime import date
from io import BytesIO

from django.db.models import Sum
from django.http import HttpResponse
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)

from transactions.models import Transaction


class MonthlyReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get_report_data(self, request):
        today = date.today()

        month = int(request.query_params.get("month", today.month))
        year = int(request.query_params.get("year", today.year))

        if month < 1 or month > 12:
            raise ValueError("Month must be between 1 and 12.")

        if year < 2000 or year > 2100:
            raise ValueError("Year must be between 2000 and 2100.")

        transactions = Transaction.objects.filter(
            user=request.user,
            date__year=year,
            date__month=month
        )

        income = transactions.filter(
            transaction_type="INCOME"
        ).aggregate(total=Sum("amount"))["total"] or 0

        expenses = transactions.filter(
            transaction_type="EXPENSE"
        ).aggregate(total=Sum("amount"))["total"] or 0

        category_summary = (
            transactions.filter(transaction_type="EXPENSE")
            .values("category")
            .annotate(total=Sum("amount"))
            .order_by("-total")
        )

        return {
            "month": month,
            "year": year,
            "total_income": float(income),
            "total_expenses": float(expenses),
            "net_savings": float(income - expenses),
            "category_summary": [
                {
                    "category": item["category"],
                    "amount": float(item["total"])
                }
                for item in category_summary
            ]
        }

    def get(self, request):
        try:
            data = self.get_report_data(request)
        except ValueError as error:
            return Response({"error": str(error)}, status=400)

        return Response(data)


class MonthlyReportPDFView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            data = MonthlyReportView().get_report_data(request)
        except ValueError as error:
            return Response({"error": str(error)}, status=400)

        buffer = BytesIO()

        document = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=20 * mm,
            leftMargin=20 * mm,
            topMargin=20 * mm,
            bottomMargin=20 * mm,
        )

        styles = getSampleStyleSheet()

        title_style = ParagraphStyle(
            "ReportTitle",
            parent=styles["Title"],
            alignment=TA_CENTER,
            textColor=colors.HexColor("#6D4AFF"),
            fontSize=22,
            spaceAfter=10,
        )

        story = []

        month_name = date(
            data["year"], data["month"], 1
        ).strftime("%B %Y")

        story.append(Paragraph("FinancePilot", title_style))
        story.append(
            Paragraph(
                f"Monthly Financial Report - {month_name}",
                styles["Heading2"]
            )
        )
        story.append(Spacer(1, 12))

        summary_data = [
            ["Financial Summary", "Amount (INR)"],
            ["Total Income", f"Rs. {data['total_income']:,.2f}"],
            ["Total Expenses", f"Rs. {data['total_expenses']:,.2f}"],
            ["Net Savings", f"Rs. {data['net_savings']:,.2f}"],
        ]

        summary_table = Table(
            summary_data,
            colWidths=[90 * mm, 70 * mm]
        )

        summary_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#6D4AFF")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("PADDING", (0, 0), (-1, -1), 9),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("BACKGROUND", (0, 1), (-1, -1), colors.HexColor("#F4F1FF")),
        ]))

        story.append(summary_table)
        story.append(Spacer(1, 25))

        story.append(
            Paragraph("Expense Category Breakdown", styles["Heading2"])
        )
        story.append(Spacer(1, 10))

        category_data = [["Category", "Amount (INR)"]]

        for item in data["category_summary"]:
            category_data.append([
                item["category"],
                f"Rs. {item['amount']:,.2f}"
            ])

        if len(category_data) == 1:
            category_data.append(["No expenses recorded", "Rs. 0.00"])

        category_table = Table(
            category_data,
            colWidths=[90 * mm, 70 * mm]
        )

        category_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#252044")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("PADDING", (0, 0), (-1, -1), 9),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ]))

        story.append(category_table)
        story.append(Spacer(1, 25))

        story.append(
            Paragraph(
                "Generated by FinancePilot",
                styles["Italic"]
            )
        )

        document.build(story)

        pdf = buffer.getvalue()
        buffer.close()

        response = HttpResponse(
            pdf,
            content_type="application/pdf"
        )

        response["Content-Disposition"] = (
            f'attachment; filename="FinancePilot_Report_{data["month"]}_{data["year"]}.pdf"'
        )

        return response
