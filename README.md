
# 💰 FinancePilot

**A Full-Stack Personal Finance Management Application**

FinancePilot is a personal finance management web application designed to help users manage their money, track income and expenses, monitor budgets, and plan savings through an interactive dashboard.

🌐 **Live Demo:** [FinancePilot](https://finance-pilot-gules.vercel.app/)

📂 **GitHub Repository:** [anishgaur-dev/FinancePilot](https://github.com/anishgaur-dev/FinancePilot)

---

## 📸 Screenshots

Explore the FinancePilot application through the screenshots below.

![FinancePilot Screenshot 1](screenshots/Screenshot%202026-12-02%20230514.png)

![FinancePilot Screenshot 2](screenshots/Screenshot%202026-12-02%20230532.png)

![FinancePilot Screenshot 3](screenshots/Screenshot%202026-12-02%20230540.png)

![FinancePilot Screenshot 4](screenshots/Screenshot%202026-12-02%20230549.png)

![FinancePilot Screenshot 5](screenshots/Screenshot%202026-12-02%20230558.png)

![FinancePilot Screenshot 6](screenshots/Screenshot%202026-12-02%20230610.png)

![FinancePilot Screenshot 7](screenshots/Screenshot%202026-12-02%20230622.png)

![FinancePilot Screenshot 8](screenshots/Screenshot%202026-12-02%20230635.png)

![FinancePilot Screenshot 9](screenshots/Screenshot%202026-12-02%20230642.png)

![FinancePilot Screenshot 10](screenshots/Screenshot%202026-12-02%20230651.png)

![FinancePilot Screenshot 11](screenshots/Screenshot%202026-12-02%20230715.png)

![FinancePilot Screenshot 12](screenshots/Screenshot%202026-12-02%20230734.png)

![FinancePilot Screenshot 13](screenshots/Screenshot%202026-12-02%20230838.png)

---

## ✨ Features

### Dashboard
- Financial overview of income, expenses, and balance
- Savings rate calculation
- Monthly financial charts
- Category-wise expense breakdown
- Recent transaction overview
- Savings goal summaries

### Transactions
- Add, edit, and delete transactions
- Manage income and expenses
- Search and filter transactions
- Categorize financial activities
- Export transactions to CSV

### Budget Management
- Create and manage monthly budgets
- Track spending against budget limits
- Monitor budget progress
- Budget threshold alerts

### Savings Goals
- Create personal savings goals
- Track savings progress
- Monitor goal completion

### Analytics and Reports
- Monthly financial analytics
- Income and expense summaries
- Financial reports
- PDF report export

### Additional Features
- JWT-based authentication
- Recurring transaction management
- Responsive user interface
- Demo account for exploring the application

---

## 🛠️ Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS
- Axios
- Recharts
- Lucide React

### Backend
- Python
- Django
- Django REST Framework
- Simple JWT

### Database
- PostgreSQL

### Deployment
- Vercel — Frontend hosting
- Render — Backend hosting and PostgreSQL database

---

## 🏗️ Project Structure

```text
FinancePilot/
│
├── accounts/
├── budgets/
├── config/
├── dashboard/
├── frontend/
│   ├── public/
│   └── src/
├── reports/
├── savings_goals/
├── screenshots/
├── transactions/
│
├── manage.py
├── requirements.txt
└── README.md
```

---

## 🚀 Getting Started

Follow these steps to run FinancePilot locally.

### Prerequisites

Make sure you have installed:

- Python
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/anishgaur-dev/FinancePilot.git
```

Navigate into the project:

```bash
cd FinancePilot
```

### 2. Set Up the Backend

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Run database migrations:

```bash
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend URL:

```text
http://127.0.0.1:8000/
```

### 3. Set Up the Frontend

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

---

## 🔐 Environment Variables

For deployment, configure the required environment variables in your hosting platform.

Example:

```env
DEBUG=False
SECRET_KEY=your-secret-key
DATABASE_URL=your-database-url
FRONTEND_URL=your-frontend-url
```

**Security Note:** Never commit secret keys, database credentials, passwords, or private environment files to GitHub.

---

## 🌍 Deployment

FinancePilot is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** PostgreSQL

Visit the live application:

👉 [https://finance-pilot-gules.vercel.app/](https://finance-pilot-gules.vercel.app/)

---

## 👨‍💻 Author

### Anish Gaur

MCA Student | Aspiring Software Developer

- GitHub: [anishgaur-dev](https://github.com/anishgaur-dev)
- LinkedIn: [anishgaur-dev](https://linkedin.com/in/anishgaur-dev/)

---

## ⭐ Support

If you find this project interesting, consider giving the repository a star.

Thank you for visiting FinancePilot!
