# School Fees Payment & Student Records Management Portal

A comprehensive lightweight portal for Ugandan primary and secondary schools to manage student fees payments and academic records.

## Features

### 💰 Payment Management
- **Automatic Paycode Generation**: Unique paycodes based on parent's phone network
  - MTN numbers: `UG-MTN-XXXXXX`
  - Airtel numbers: `UG-AIR-XXXXXX`
- **Mobile Money Integration**
  - MTN MoMo API integration
  - Airtel Money API integration
- **Instant SMS Receipting**: Automatic SMS notifications to parents upon payment confirmation
- **Transaction Reconciliation**: Admin ledger for approving/rejecting pending transactions

### 📊 Student Records
- Complete student information management
- Class-wise student distribution
- Fee balance tracking
- Academic year management

### 📝 UNEB-Compliant Report Cards
- Termly report card generation
- UNEB grading system (A-F)
- Subject-wise marks breakdown
- PDF export capability
- Teacher and head teacher comments

### 📱 Dashboard & Analytics
- Real-time statistics
- Fees collected vs outstanding balances
- Payment method distribution
- Recent transactions overview

## Tech Stack

### Frontend
- React 18 with Vite
- Tailwind CSS for styling
- Lucide React icons
- React Router for navigation
- Axios for API calls

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT authentication
- RESTful API architecture

### Integrations
- MTN MoMo Collections API
- Airtel Money Payments API
- Africa's Talking / Twilio for SMS

## Project Structure

```
school-portal/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   │   ├── Sidebar.jsx
│   │   │   ├── DashboardStats.jsx
│   │   │   └── TransactionLedger.jsx
│   │   ├── utils/
│   │   │   ├── api.js       # API client
│   │   │   └── helpers.js   # Utility functions
│   │   ├── context/         # React context
│   │   ├── pages/           # Page components
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── backend/                  # Node.js backend
    ├── models/              # Mongoose models
    │   ├── Student.js
    │   ├── Transaction.js
    │   ├── ReportCard.js
    │   └── User.js
    ├── routes/              # API routes
    │   ├── students.js
    │   ├── transactions.js
    │   ├── payments.js
    │   ├── reports.js
    │   └── dashboard.js
    ├── services/            # External services
    │   ├── mtnMoMoService.js
    │   ├── airtelMoneyService.js
    │   └── smsService.js
    ├── server.js            # Main server file
    └── package.json
```

## Installation

### Prerequisites
- Node.js 16+ 
- MongoDB 4.4+
- npm or yarn

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Edit .env with your credentials
# - MongoDB URI
# - MTN MoMo API keys
# - Airtel Money API keys
# - SMS provider credentials

# Start development server
npm run dev

# Or start production server
npm start
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## API Endpoints

### Students
- `GET /api/students` - List all students
- `GET /api/students/:id` - Get single student
- `POST /api/students` - Create new student
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student
- `POST /api/students/:id/paycode` - Generate paycode

### Transactions
- `GET /api/transactions` - List transactions (with filters)
- `GET /api/transactions/:id` - Get single transaction
- `POST /api/transactions` - Create transaction
- `POST /api/transactions/:id/reconcile` - Reconcile transaction
- `GET /api/transactions/export` - Export as CSV

### Payments
- `POST /api/payments/mtn` - Initiate MTN MoMo payment
- `POST /api/payments/airtel` - Initiate Airtel Money payment
- `GET /api/payments/status/:ref` - Check payment status
- `POST /api/payments/webhook/mtn` - MTN webhook
- `POST /api/payments/webhook/airtel` - Airtel webhook

### Reports
- `POST /api/reports/:studentId` - Generate report card
- `GET /api/reports/student/:studentId` - Get student's report cards
- `GET /api/reports/:studentId/:term/pdf` - Export PDF

### Dashboard
- `GET /api/dashboard/stats` - Get statistics
- `GET /api/dashboard/recent-transactions` - Recent transactions
- `GET /api/dashboard/class-distribution` - Class distribution
- `GET /api/dashboard/payment-distribution` - Payment methods

## Environment Variables

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/school-portal-ug

# JWT
JWT_SECRET=your-secret-key

# MTN MoMo
MTN_API_BASE_URL=https://sandbox.momodeveloper.mtn.com
MTN_API_KEY=your-api-key
MTN_SUBSCRIPTION_KEY=your-subscription-key

# Airtel Money
AIRTEL_API_BASE_URL=https://openapiuat.airtel.africa
AIRTEL_API_KEY=your-api-key
AIRTEL_SECRET_KEY=your-secret-key

# SMS (Africa's Talking)
SMS_PROVIDER=africastalking
AFRICASTALKING_USERNAME=your-username
AFRICASTALKING_API_KEY=your-api-key

# School Info
SCHOOL_NAME=Your School Name
SCHOOL_CODE=UG-XXX-001
```

## Paycode Generation Logic

The system automatically generates unique paycodes based on the parent's phone number:

1. **MTN Numbers** (77, 78, 31): `UG-MTN-{StudentID}`
2. **Airtel Numbers** (75, 76, 39): `UG-AIR-{StudentID}`
3. **Other Networks**: `UG-UNK-{StudentID}`

Example:
- Phone: +256772345678 → Network: MTN → Paycode: UG-MTN-000123

## SMS Templates

### Payment Receipt
```
Dear Parent,

Payment Received!
Student: John Mukasa
Amount: UGX 350,000
Paycode: UG-MTN-000123
Ref: MOB-2024-123456

Thank you for paying school fees to Kampala Primary School.
For queries, contact the bursar.
```

### Fees Reminder
```
Dear Parent,

Fees Reminder
Student: John Mukasa
Balance: UGX 150,000
Due Date: 2024-02-28

Please pay to avoid disruption. Kampala Primary School
```

## UNEB Grading System

| Marks Range | Grade | Description |
|------------|-------|-------------|
| 80-100     | A     | Excellent   |
| 70-79      | B     | Very Good   |
| 60-69      | C     | Good        |
| 50-59      | D     | Fair        |
| 40-49      | E     | Pass        |
| 0-39       | F     | Fail        |

## Security Considerations

1. **Authentication**: JWT-based authentication for API access
2. **Authorization**: Role-based access control (Admin, Bursar, Teacher)
3. **Data Validation**: Input validation on all endpoints
4. **HTTPS**: Use HTTPS in production
5. **API Keys**: Store securely in environment variables
6. **Webhooks**: Verify webhook signatures from payment providers

## License

MIT License - See LICENSE file for details.

## Support

For support and queries, contact the development team.
