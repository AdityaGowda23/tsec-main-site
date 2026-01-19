# TSEC Student Council Website

A modern, responsive website for TSEC Student Council with a complete contact form system using Express.js and Nodemailer.

## 🚀 Features

- **Modern Design**: Beautiful, responsive UI with smooth animations
- **Contact Form**: Full-featured contact system with email notifications
- **Email Integration**: Automatic email sending using Nodemailer
- **Security**: Rate limiting, input validation, and CORS protection
- **Professional Emails**: Beautiful HTML email templates
- **Auto-Reply**: Automatic confirmation emails to users

## 📋 Prerequisites

- Node.js (v18 or higher)
- Gmail account with App Password enabled
- npm or yarn package manager

## 🛠️ Installation

1. **Clone or download the project**
   ```bash
   cd tsec-website
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   - Copy `.env` file and update the values:
   ```env
   PORT=3000
   NODE_ENV=development
   GMAIL_USER=your-email@gmail.com
   GMAIL_APP_PASSWORD=your-16-character-app-password
   ```

4. **Set up Gmail App Password**
   - Go to your Google Account settings
   - Enable 2-Factor Authentication
   - Go to Security > 2-Step Verification > App passwords
   - Generate an app password for "Mail"
   - Use that 16-character password in `.env` file

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```
This starts the server with nodemon for auto-restart on file changes.

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3000`

## 📧 Email Configuration

The contact form sends emails to: `stucounofficial25@gmail.com`

### Email Features:
- **Professional HTML templates** with TSEC branding
- **Auto-reply confirmation** to the sender
- **Detailed contact information** in organized format
- **Mobile-responsive** email design
- **Reply-to functionality** for easy responses

## 🔒 Security Features

- **Rate Limiting**: 5 requests per 15 minutes per IP
- **Input Validation**: Server-side validation using express-validator
- **CORS Protection**: Configurable cross-origin resource sharing
- **Helmet Security**: Security headers for production
- **Environment Variables**: Sensitive data protection

## 📁 Project Structure

```
tsec-website/
├── server.js              # Express server with Nodemailer
├── index.html             # Main website file
├── package.json           # Dependencies and scripts
├── .env                   # Environment variables (create this)
├── .gitignore            # Git ignore file
├── README.md             # This file
└── [other website files] # CSS, images, etc.
```

## 🔧 API Endpoints

### POST `/api/contact`
Send contact form message

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Inquiry about events",
  "message": "Hello, I would like to know more about upcoming events."
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Message sent successfully! You should receive a confirmation email shortly."
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [...]
}
```

### GET `/api/health`
Health check endpoint

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456
}
```

## 🎨 Frontend Features

- **Loading States**: Animated spinner during form submission
- **Success/Error Messages**: Clear feedback to users
- **Form Validation**: Client-side and server-side validation
- **Responsive Design**: Works on all devices
- **Professional UI**: Modern design with smooth animations

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production Deployment
1. Set `NODE_ENV=production` in environment
2. Configure production Gmail credentials
3. Set appropriate `FRONTEND_URL` if needed
4. Run: `npm start`

### Environment Variables for Production
```env
NODE_ENV=production
PORT=3000
GMAIL_USER=your-production-email@gmail.com
GMAIL_APP_PASSWORD=your-production-app-password
FRONTEND_URL=https://your-domain.com
```

## 📝 Customization

### Email Templates
Edit the HTML templates in `server.js` to customize:
- Email styling and branding
- Content and messaging
- Contact information

### Form Validation
Modify validation rules in `server.js`:
- Field length limits
- Required fields
- Email format validation

### Rate Limiting
Adjust rate limiting in `server.js`:
- Time window (default: 15 minutes)
- Request limit (default: 5 requests)
- Custom error messages

## 🐛 Troubleshooting

### Common Issues:

1. **Gmail Authentication Error**
   - Ensure 2FA is enabled on Gmail
   - Use App Password, not regular password
   - Check if "Less secure app access" is disabled (it should be)

2. **Port Already in Use**
   - Change PORT in `.env` file
   - Kill existing processes: `npx kill-port 3000`

3. **CORS Errors**
   - Check FRONTEND_URL in `.env`
   - Ensure proper origin configuration

4. **Rate Limiting Issues**
   - Wait 15 minutes between requests
   - Adjust rate limiting settings if needed

## 📞 Support

For issues or questions:
- Email: stucounofficial25@gmail.com
- Check server logs for detailed error messages
- Verify environment variables are set correctly

## 📄 License

This project is for TSEC Student Council internal use.

---

**Made with ❤️ for TSEC Student Council**
