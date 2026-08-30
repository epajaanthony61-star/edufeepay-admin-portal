const axios = require('axios');

class MTNMoMoService {
  constructor() {
    this.baseUrl = process.env.MTN_API_BASE_URL || 'https://sandbox.momodeveloper.mtn.com';
    this.apiKey = process.env.MTN_API_KEY;
    this.subscriptionKey = process.env.MTN_SUBSCRIPTION_KEY;
    this.providerRef = process.env.MTN_PROVIDER_REF || 'school-portal-ug';
    this.token = null;
    this.tokenExpiry = null;
  }

  async authenticate() {
    if (this.token && this.tokenExpiry > Date.now()) {
      return this.token;
    }

    try {
      const response = await axios.post(
        `${this.baseUrl}/collection/token/`,
        {},
        {
          headers: {
            'Authorization': `Basic ${Buffer.from(`${this.apiKey}:${this.subscriptionKey}`).toString('base64')}`,
            'Ocp-Apim-Subscription-Key': this.subscriptionKey
          }
        }
      );

      this.token = response.data.access_token;
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 60000;
      
      return this.token;
    } catch (error) {
      console.error('MTN MoMo authentication error:', error.response?.data || error.message);
      throw new Error('Failed to authenticate with MTN MoMo');
    }
  }

  async initiatePayment(phoneNumber, amount, paycode, studentName) {
    try {
      await this.authenticate();

      const transactionRef = `SCH-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      
      const response = await axios.post(
        `${this.baseUrl}/collection/v1_0/requesttopay`,
        {
          amount: amount.toString(),
          currency: 'UGX',
          externalId: paycode,
          payer: {
            partyIdType: 'MSISDN',
            partyId: phoneNumber.replace('+', '')
          },
          payerMessage: `School fees payment for ${studentName}`,
          payeeNote: 'Thank you for your payment'
        },
        {
          headers: {
            'Authorization': `Bearer ${this.token}`,
            'X-Reference-Id': transactionRef,
            'X-Target-Environment': 'sandbox',
            'Ocp-Apim-Subscription-Key': this.subscriptionKey,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        transactionRef,
        status: 'pending',
        message: 'Payment request sent successfully'
      };
    } catch (error) {
      console.error('MTN MoMo payment initiation error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to initiate payment'
      };
    }
  }

  async checkPaymentStatus(transactionRef) {
    try {
      await this.authenticate();

      const response = await axios.get(
        `${this.baseUrl}/collection/v1_0/requesttopay/${transactionRef}`,
        {
          headers: {
            'Authorization': `Bearer ${this.token}`,
            'X-Target-Environment': 'sandbox',
            'Ocp-Apim-Subscription-Key': this.subscriptionKey
          }
        }
      );

      return {
        success: true,
        status: response.data.status,
        amount: response.data.amount,
        externalId: response.data.externalId
      };
    } catch (error) {
      console.error('MTN MoMo status check error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to check payment status'
      };
    }
  }
}

module.exports = new MTNMoMoService();
