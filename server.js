const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable for development
  crossOriginResourcePolicy: { policy: "cross-origin" }, // Allow images from same origin
}));

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 35 * 60 * 1000, // 15 minutes
  max: 3, // Limit each IP to 5 requests per windowMs
  message: {
    error: 'Too many contact form submissions, please try again later.',
    retryAfter: '35 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to contact endpoint
app.use('/api/contact', limiter);

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files with caching headers for better performance
// Serve all static files from root directory - MUST be before routes
app.use(express.static(path.join(__dirname), {
  etag: true, // Enable ETag for better caching
  lastModified: true,
  setHeaders: (res, filePath) => {
    // Set longer cache for images
    if (filePath.match(/\.(jpg|jpeg|png|gif|webp|svg|ico|JPG|JPEG|PNG)$/i)) {
      res.setHeader('Cache-Control', 'public, max-age=2592000'); // 30 days
    } else if (filePath.match(/\.(css|js)$/i)) {
      res.setHeader('Cache-Control', 'public, max-age=604800'); // 7 days
    } else {
      res.setHeader('Cache-Control', 'public, max-age=3600'); // 1 hour for other files
    }
  }
}));

// Explicit static handlers for key directories to ensure proper serving
app.use('/SHAZAMSponsor', express.static(path.join(__dirname, 'SHAZAMSponsor'), {
  etag: true,
  lastModified: true,
  setHeaders: (res, filePath) => {
    if (filePath.match(/\.(jpg|jpeg|png|gif|webp|svg|ico|JPG|JPEG|PNG)$/i)) {
      res.setHeader('Cache-Control', 'public, max-age=2592000'); // 30 days
    }
  }
}));

app.use('/meet-our-team', express.static(path.join(__dirname, 'meet-our-team'), {
  etag: true,
  lastModified: true,
  setHeaders: (res, filePath) => {
    if (filePath.match(/\.(jpg|jpeg|png|gif|webp|svg|ico|JPG|JPEG|PNG)$/i)) {
      res.setHeader('Cache-Control', 'public, max-age=2592000'); // 30 days
    }
  }
}));

app.use('/Gallery_SMF', express.static(path.join(__dirname, 'Gallery_SMF'), {
  etag: true,
  lastModified: true,
  setHeaders: (res, filePath) => {
    if (filePath.match(/\.(jpg|jpeg|png|gif|webp|svg|ico|JPG|JPEG|PNG)$/i)) {
      res.setHeader('Cache-Control', 'public, max-age=2592000'); // 30 days
    }
  }
}));

// Create Nodemailer transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD
    },
    tls: {
      rejectUnauthorized: false
    }
  });
};

// Validation middleware
const validateContactForm = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Name can only contain letters and spaces'),
  
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('subject')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Subject must be between 5 and 200 characters'),
  
  body('message')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters')
];

// Contact form endpoint
app.post('/api/contact', validateContactForm, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { name, email, subject, message } = req.body;

    // Create transporter
    const transporter = createTransporter();

    // Verify transporter configuration
    await transporter.verify();

    // Email to TSEC Student Council
    const recipientMailOptions = {
      from: `"TSEC Contact Form" <${process.env.GMAIL_USER}>`,
      to: 'stucounofficial25@gmail.com',
      subject: `Contact Form: ${subject}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 700px; margin: 0 auto; background: #f8fafc;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #0a0f14 0%, #17c59d 100%); padding: 40px 30px; text-align: center; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">New Contact Message</h1>
            <p style="color: #e8f0f2; margin: 12px 0 0 0; font-size: 16px; opacity: 0.9;">TSEC Student Council Website</p>
            <div style="width: 60px; height: 4px; background: #17c59d; margin: 20px auto 0; border-radius: 2px;"></div>
          </div>
          
          <!-- Content -->
          <div style="background: white; padding: 40px 30px;">
            <!-- Contact Info Card -->
            <div style="background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); padding: 30px; border-radius: 12px; margin-bottom: 30px; border-left: 6px solid #17c59d;">
              <h2 style="color: #1e293b; margin: 0 0 20px 0; font-size: 22px; font-weight: 600;">Contact Information</h2>
              <div style="display: grid; gap: 15px;">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div style="width: 40px; height: 40px; background: #17c59d; border-radius: 50%; display: flex; align-items: center; justify-content: center; line-height: 1;">
                    <span style="color: white; font-weight: bold; font-size: 18px; font-family: Arial, sans-serif;">👤</span>
                  </div>
                  <div>
                    <div style="font-weight: 600; color: #475569; font-size: 14px; margin-bottom: 2px;">Full Name</div>
                    <div style="color: #1e293b; font-size: 18px; font-weight: 500;">${name}</div>
                  </div>
                </div>
                
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div style="width: 40px; height: 40px; background: #3b82f6; border-radius: 50%; display: flex; align-items: center; justify-content: center; line-height: 1;">
                    <span style="color: white; font-weight: bold; font-size: 18px; font-family: Arial, sans-serif;">✉</span>
                  </div>
                  <div>
                    <div style="font-weight: 600; color: #475569; font-size: 14px; margin-bottom: 2px;">Email Address</div>
                    <div style="color: #1e293b; font-size: 18px; font-weight: 500;">
                      <a href="mailto:${email}" style="color: #17c59d; text-decoration: none; border-bottom: 2px solid transparent; transition: border-color 0.2s;">${email}</a>
                    </div>
                  </div>
                </div>
                
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div style="width: 40px; height: 40px; background: #f59e0b; border-radius: 50%; display: flex; align-items: center; justify-content: center; line-height: 1;">
                    <span style="color: white; font-weight: bold; font-size: 18px; font-family: Arial, sans-serif;">✎</span>
                  </div>
                  <div>
                    <div style="font-weight: 600; color: #475569; font-size: 14px; margin-bottom: 2px;">Subject</div>
                    <div style="color: #1e293b; font-size: 18px; font-weight: 500;">${subject}</div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Message Card -->
            <div style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 30px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
              <h3 style="color: #1e293b; margin: 0 0 20px 0; font-size: 20px; font-weight: 600; display: flex; align-items: center; gap: 10px;">
                <span style="width: 24px; height: 24px; background: #17c59d; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px; line-height: 1; font-family: Arial, sans-serif;">💬</span>
                Message Content
              </h3>
              <div style="background: #f8fafc; padding: 25px; border-radius: 8px; border-left: 4px solid #17c59d;">
                <div style="line-height: 1.7; color: #374151; font-size: 16px; white-space: pre-wrap;">${message}</div>
              </div>
            </div>
          </div>
          
          <!-- Footer -->
          <div style="background: #f1f5f9; padding: 30px; text-align: center; border-radius: 0 0 12px 12px; border-top: 1px solid #e2e8f0;">
            <div style="margin-bottom: 20px;">
              <div style="display: inline-flex; align-items: center; gap: 15px; background: white; padding: 15px 25px; border-radius: 50px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <span style="color: #17c59d; font-size: 18px; font-family: Arial, sans-serif;">✉</span>
                <span style="color: #475569; font-weight: 500;">Reply directly to respond to ${name}</span>
              </div>
            </div>
            <div style="color: #64748b; font-size: 14px; line-height: 1.5;">
              <div style="margin-bottom: 8px;"><span style="font-family: Arial, sans-serif;">🌐</span> Sent from TSEC Student Council website</div>
              <div style="margin-bottom: 8px;"><span style="font-family: Arial, sans-serif;">⏰</span> Received on ${new Date().toLocaleString('en-IN', { 
                timeZone: 'Asia/Kolkata',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}</div>
              <div style="font-weight: 600; color: #17c59d;">TSEC Student Council Team</div>
            </div>
          </div>
        </div>
      `,
      text: `
New Contact Form Message - TSEC Student Council

Contact Information:
Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}

---
Reply directly to this email to respond to ${name}
This message was sent from the TSEC website contact form
Received on ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
      `,
      replyTo: email
    };

    // Auto-reply email to sender
    const autoReplyOptions = {
      from: `"TSEC Student Council" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: `Thank you for contacting TSEC Student Council - We received your message!`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 700px; margin: 0 auto; background: #f8fafc;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #0a0f14 0%, #17c59d 100%); padding: 40px 30px; text-align: center; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">Thank You, ${name}! <span style="font-family: Arial, sans-serif;">🎉</span></h1>
            <p style="color: #e8f0f2; margin: 12px 0 0 0; font-size: 16px; opacity: 0.9;">TSEC Student Council</p>
            <div style="width: 60px; height: 4px; background: #17c59d; margin: 20px auto 0; border-radius: 2px;"></div>
          </div>
          
          <!-- Content -->
          <div style="background: white; padding: 40px 30px;">
            <!-- Thank you message -->
            <div style="text-align: center; margin-bottom: 30px;">
              <div style="width: 80px; height: 80px; background: linear-gradient(135deg, #10b981 0%, #17c59d 100%); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3); line-height: 1;">
                <span style="color: white; font-size: 36px; font-family: Arial, sans-serif;">✓</span>
              </div>
              <h2 style="color: #1e293b; margin: 0 0 15px 0; font-size: 24px; font-weight: 600;">Message Received Successfully!</h2>
              <p style="color: #64748b; font-size: 16px; line-height: 1.6; margin: 0;">
                We have successfully received your message and appreciate you reaching out to us. 
                Our team will review your inquiry and get back to you as soon as possible.
              </p>
            </div>
            
            <!-- Message Summary -->
            <div style="background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); padding: 30px; border-radius: 12px; border-left: 6px solid #17c59d; margin-bottom: 30px;">
              <h3 style="color: #1e293b; margin: 0 0 20px 0; font-size: 20px; font-weight: 600; display: flex; align-items: center; gap: 10px;">
                <span style="width: 24px; height: 24px; background: #17c59d; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px; line-height: 1; font-family: Arial, sans-serif;">📋</span>
                Your Message Summary
              </h3>
              <div style="margin-bottom: 15px;">
                <div style="font-weight: 600; color: #475569; font-size: 14px; margin-bottom: 5px;">Subject:</div>
                <div style="color: #1e293b; font-size: 16px; padding: 10px 15px; background: white; border-radius: 6px; border: 1px solid #e2e8f0;">${subject}</div>
              </div>
              <div>
                <div style="font-weight: 600; color: #475569; font-size: 14px; margin-bottom: 5px;">Message:</div>
                <div style="color: #374151; font-size: 15px; line-height: 1.6; padding: 15px; background: white; border-radius: 6px; border: 1px solid #e2e8f0; font-style: italic; white-space: pre-wrap;">"${message}"</div>
              </div>
            </div>
            
            <!-- Contact Info -->
            <div style="background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 25px; text-align: center;">
              <h4 style="color: #1e293b; margin: 0 0 15px 0; font-size: 18px; font-weight: 600;">Need Immediate Assistance?</h4>
              <p style="color: #64748b; font-size: 15px; line-height: 1.6; margin-bottom: 20px;">
                If you have any urgent matters, feel free to reach out to us directly:
              </p>
              <div style="display: inline-flex; align-items: center; gap: 10px; background: #17c59d; color: white; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: 500;">
                <span style="font-family: Arial, sans-serif;">✉</span>
                <a href="mailto:stucounofficial25@gmail.com" style="color: white; text-decoration: none;">stucounofficial25@gmail.com</a>
              </div>
            </div>
          </div>
          
          <!-- Footer -->
          <div style="background: #f1f5f9; padding: 30px; text-align: center; border-radius: 0 0 12px 12px; border-top: 1px solid #e2e8f0;">
            <div style="margin-bottom: 20px;">
              <div style="color: #1e293b; font-size: 18px; font-weight: 600; margin-bottom: 8px;">Best regards,</div>
              <div style="color: #17c59d; font-size: 20px; font-weight: 700;">TSEC Student Council Team</div>
            </div>
            <div style="color: #64748b; font-size: 14px; line-height: 1.5;">
              <div style="margin-bottom: 5px;"><span style="font-family: Arial, sans-serif;">🌐</span> Visit our website for more updates</div>
              <div><span style="font-family: Arial, sans-serif;">📱</span> Follow us on social media for latest news</div>
            </div>
          </div>
        </div>
      `,
      text: `
Thank You, ${name}!

We have successfully received your message and appreciate you reaching out to us. 
Our team will review your inquiry and get back to you as soon as possible.

Your Message Summary:
Subject: ${subject}
Message: "${message}"

If you have any urgent matters, feel free to reach out to us directly at stucounofficial25@gmail.com

Best regards,
TSEC Student Council Team
      `
    };

    // Send both emails
    console.log('Sending emails...');
    await Promise.all([
      transporter.sendMail(recipientMailOptions),
      transporter.sendMail(autoReplyOptions)
    ]);

    console.log(`Contact form email sent successfully from ${email}`);
    
    res.status(200).json({
      success: true,
      message: 'Message sent successfully! You should receive a confirmation email shortly.'
    });

  } catch (error) {
    console.error('Error sending email:', error);
    
    res.status(500).json({
      success: false,
      error: 'Failed to send message',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Helper function to send HTML files with caching headers
function sendHTMLFile(res, filePath) {
  // Set caching headers for HTML files (shorter cache for HTML)
  res.setHeader('Cache-Control', 'public, max-age=3600'); // 1 hour cache
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.sendFile(filePath, (err) => {
    if (err) {
      // Don't log ECONNABORTED errors - these are normal when clients cancel requests
      // (e.g., browser navigation, redirects, page refreshes)
      if (err.code !== 'ECONNABORTED' && err.code !== 'ECANCELED') {
        console.error(`Error serving file ${filePath}:`, err);
        if (!res.headersSent) {
          res.status(404).send('File not found');
        }
      }
      // Silently ignore aborted/canceled requests
    }
  });
}

// Clean URL routes - Must be before the catch-all route
app.get('/team', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'meet-our-team', 'team.html'));
});

app.get('/marathon', (req, res) => {
  // Update this path when your React marathon app is ready
  sendHTMLFile(res, path.join(__dirname, 'index.html')); // Placeholder
});

app.get('/shazam', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'SHAZAMSponsor', 'shazam.html'));
});

// Gallery routes
app.get('/shazam_gallery', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'Gallery_SMF', 'gallery_shazam.html'));
});

app.get('/marathon_gallery', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'Gallery_SMF', 'gallery_marathon.html'));
});

app.get('/faisca_gallery', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'Gallery_SMF', 'gallery_faisca.html'));
});

// Alternative gallery routes with /gallery/ prefix
app.get('/gallery/shazam', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'Gallery_SMF', 'gallery_shazam.html'));
});

app.get('/gallery/marathon', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'Gallery_SMF', 'gallery_marathon.html'));
});

app.get('/gallery/faisca', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'Gallery_SMF', 'gallery_faisca.html'));
});

// Home page route
app.get('/home', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'index.html'));
});

// Section routes - serve index.html and let client-side JS handle scrolling
app.get('/about', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'index.html'));
});

app.get('/gallery', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'index.html'));
});

app.get('/events', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'index.html'));
});

app.get('/contact', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'index.html'));
});

// Root route - home page
app.get('/', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'index.html'));
});

// Serve index.html for all other routes (SPA support)
app.get('*', (req, res) => {
  sendHTMLFile(res, path.join(__dirname, 'index.html'));
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Start server with error handling
const server = app.listen(PORT, () => {
  console.log(`🚀 TSEC Website server running on port ${PORT}`);
  console.log(`📧 Email service: ${process.env.GMAIL_USER ? 'Configured' : 'Not configured'}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Access your website at: http://127.0.0.1:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use!`);
    console.log(`💡 Try a different port: set PORT=3003 && node server.js`);
    process.exit(1);
  } else {
    console.error('❌ Server error:', err);
    process.exit(1);
  }
});

module.exports = app;
