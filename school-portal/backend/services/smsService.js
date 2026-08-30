const axios = require('axios');

class SMSService {
  constructor() {
    this.provider = process.env.SMS_PROVIDER || 'africastalking';
    this.config = {
      africastalking: {
        username: process.env.AFRICASTALKING_USERNAME,
        apiKey: process.env.AFRICASTALKING_API_KEY,
        url: 'https://api.africastalking.com/version1/messaging'
      },
      twilio: {
        accountSid: process.env.TWILIO_ACCOUNT_SID,
        authToken: process.env.TWILIO_AUTH_TOKEN,
        phoneNumber: process.env.TWILIO_PHONE_NUMBER,
        url: `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`
      }
    };
  }

  async sendSMS(phoneNumber, message) {
    try {
      // Format phone number for Uganda (+256...)
      const formattedPhone = this.formatPhoneNumber(phoneNumber);

      if (this.provider === 'africastalking') {
        return await this.sendViaAfricaTalking(formattedPhone, message);
      } else if (this.provider === 'twilio') {
        return await this.sendViaTwilio(formattedPhone, message);
      } else {
        console.log('SMS (mock):', { to: formattedPhone, message });
        return { success: true, messageId: 'mock-' + Date.now() };
      }
    } catch (error) {
      console.error('SMS sending error:', error.message);
      return { success: false, error: error.message };
    }
  }

  formatPhoneNumber(phone) {
    let cleaned = phone.replace(/[^0-9]/g, '');
    
    if (cleaned.startsWith('256')) {
      return '+' + cleaned;
    } else if (cleaned.startsWith('0')) {
      return '+256' + cleaned.substring(1);
    } else if (cleaned.length === 9) {
      return '+256' + cleaned;
    }
    
    return cleaned.startsWith('+') ? cleaned : '+256' + cleaned;
  }

  async sendViaAfricaTalking(phoneNumber, message) {
    const config = this.config.africastalking;
    
    const response = await axios.post(
      config.url,
      new URLSearchParams({
        username: config.username,
        to: phoneNumber,
        message: message,
        from: 'SchoolFees'
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'apiKey': config.apiKey
        }
      }
    );

    const result = response.data.SMSSendData[0];
    return {
      success: result.statusCode === '101',
      messageId: result.messageId,
      status: result.status
    };
  }

  async sendViaTwilio(phoneNumber, message) {
    const config = this.config.twilio;
    
    const response = await axios.post(
      config.url,
      new URLSearchParams({
        To: phoneNumber,
        From: config.phoneNumber,
        Body: message
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': 'Basic ' + Buffer.from(`${config.accountSid}:${config.authToken}`).toString('base64')
        }
      }
    );

    return {
      success: true,
      messageId: response.data.sid,
      status: response.data.status
    };
  }

  // Payment receipt SMS template
  generateReceiptSMS(studentName, amount, paycode, transactionRef, schoolName) {
    const formattedAmount = new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0
    }).format(amount);

    return `Dear Parent,\n\nPayment Received!\nStudent: ${studentName}\nAmount: ${formattedAmount}\nPaycode: ${paycode}\nRef: ${transactionRef}\n\nThank you for paying school fees to ${schoolName}.\nFor queries, contact the bursar.`;
  }

  // Payment reminder SMS template
  generateReminderSMS(studentName, balance, dueDate, schoolName) {
    const formattedBalance = new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0
    }).format(balance);

    return `Dear Parent,\n\nFees Reminder\nStudent: ${studentName}\nBalance: ${formattedBalance}\nDue Date: ${dueDate}\n\nPlease pay to avoid disruption. ${schoolName}`;
  }

  // Transaction reconciliation SMS
  generateReconciliationSMS(studentName, action, amount, schoolName) {
    const formattedAmount = new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0
    }).format(amount);

    if (action === 'approved') {
      return `Dear Parent,\n\nPayment Confirmed!\nStudent: ${studentName}\nAmount: ${formattedAmount}\nhas been credited to your account.\n\n${schoolName}`;
    } else {
      return `Dear Parent,\n\nPayment Issue\nStudent: ${studentName}\nAmount: ${formattedAmount}\nrequires verification. Contact school.\n\n${schoolName}`;
    }
  }
}

module.exports = new SMSService();
