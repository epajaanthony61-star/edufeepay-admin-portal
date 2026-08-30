const axios = require('axios');

class AirtelMoneyService {
  constructor() {
    this.baseUrl = process.env.AIRTEL_API_BASE_URL || 'https://openapiuat.airtel.africa';
    this.apiKey = process.env.AIRTEL_API_KEY;
    this.secretKey = process.env.AIRTEL_SECRET_KEY;
    this.token = null;
    this.tokenExpiry = null;
  }

  async authenticate() {
    if (this.token && this.tokenExpiry > Date.now()) {
      return this.token;
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/merchant/v1/oauth2/token`,
        {
          grant_type: 'client_credentials'
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Basic ${Buffer.from(`${this.apiKey}:${this.secretKey}`).toString('base64')}`
          }
        }
      );

      this.token = response.data.access_token;
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 60000;
      
      return this.token;
    } catch (error) {
      console.error('Airtel Money authentication error:', error.response?.data || error.message);
      throw new Error('Failed to authenticate with Airtel Money');
    }
  }

  async initiatePayment(phoneNumber, amount, paycode, studentName) {
    try {
      await this.authenticate();

      const transactionRef = `AIR-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      
      // Format phone number for Airtel (should start with country code without +)
      const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber.substring(1) : phoneNumber;
      
      const response = await axios.post(
        `${this.baseUrl}/merchant/v1/payments`,
        {
          country: 'UG',
          currency: 'UGX',
          amount: amount.toString(),
          reference: transactionRef,
          custom_reference: paycode,
          payer: {
            country: 'UG',
            msisdn: formattedPhone
          },
          description: `School fees payment for ${studentName}`
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token}`,
            'X-Country': 'UG',
            'X-Currency': 'UGX'
          }
        }
      );

      return {
        success: true,
        transactionRef,
        orderId: response.data.order_id,
        status: 'pending',
        message: 'Payment request sent successfully'
      };
    } catch (error) {
      console.error('Airtel Money payment initiation error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to initiate payment'
      };
    }
  }

  async checkPaymentStatus(orderId) {
    try {
      await this.authenticate();

      const response = await axios.get(
        `${this.baseUrl}/merchant/v1/payments/${orderId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.token}`,
            'X-Country': 'UG',
            'X-Currency': 'UGX'
          }
        }
      );

      return {
        success: true,
        status: response.data.status, // SUCCESS, FAILED, PENDING
        amount: response.data.amount,
        reference: response.data.reference
      };
    } catch (error) {
      console.error('Airtel Money status check error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to check payment status'
      };
    }
  }
}

module.exports = new AirtelMoneyService();
