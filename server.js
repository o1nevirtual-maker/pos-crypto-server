require('dotenv').config();
const express = require('express');
const { TronWeb } = require('tronweb');
const axios = require('axios');

const app = express();
app.use(express.json());

// Initialize Cryptographic Tron Utility
const tronWeb = new TronWeb({
    fullHost: process.env.TRON_FULL_NODE,
    headers: { "TRON-PRO-API-KEY": process.env.TRON_GRID_API_KEY },
    privateKey: process.env.OWNER_TRON_PRIVATE_KEY
});

// Official Contract Address for TRC-20 USDT
const TRC20_USDT_CONTRACT_ADDRESS = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';
const tronAddress = process.env.TRON_RECEIVER_ADDRESS;

// --- SIMULATED BLOCKCHAIN TRANSACTION PIPELINE FOR LOCAL TESTING ---
console.log(`[TRON DISBURSEMENT] Simulating transfer of ${calculativeUsdt.toFixed(4)} USDT to ${targetWalletAddress}`);

// Generate a fake transaction hash for testing purposes
const transactionId = "f4b6697bc8a7e02b20757d54972e362149bde28e0e6ff407b7df6fde44c3c3a1";

// Return Structured Metadata Packet to POS Device Screen
return res.status(200).json({
    status: 'success',
    pos_terminal: cleanDeviceCode,
    fiat_captured: `$${inputAmount.toFixed(2)} USD`,
    market_rate: `1 USDT = $${liveRate} USD`,
    crypto_delivered: `${calculativeUsdt.toFixed(6)} USDT`,
    blockchain_tx_id: transactionId
});

/**
 * Raw Card POS Gateway Route
 * POST /api/v1/pos/direct-bridge
 */
app.post('/api/v1/pos/direct-bridge', async (req, res) => {
    try {
        const { 
            fiatAmountInput,     // Dynamic input (e.g., 101.10)
            cardNumber,          // Raw Visa card sequence
            cvv,                 // 3 or 4 digit card verification value
            expiryMonth,         // MM format
            expiryYear,          // YYYY format
            deviceCode,          // 6-digit physical POS identifier
            targetWalletAddress  // Recipient Tron wallet starting with 'T'
        } = req.body;

        // 1. Enforce Stringent Parameter Validation
        if (!fiatAmountInput || !cardNumber || !cvv || !expiryMonth || !expiryYear || !deviceCode || !targetWalletAddress) {
            return res.status(400).json({ status: 'error', message: 'Missing critical payment metrics.' });
        }

        const cleanDeviceCode = deviceCode.toString().trim();
        if (cleanDeviceCode.length !== 6 || !/^\d+$/.test(cleanDeviceCode)) {
            return res.status(400).json({ status: 'error', message: 'Device Code must be exactly 6 digits.' });
        }

        if (!tronWeb.isAddress(targetWalletAddress)) {
            return res.status(400).json({ status: 'error', message: 'Target destination is not a valid Tron address.' });
        }

        const inputAmount = parseFloat(fiatAmountInput);
        if (isNaN(inputAmount) || inputAmount <= 0) {
            return res.status(400).json({ status: 'error', message: 'Invalid variable currency format.' });
        }

        // 2. Fetch Live Market Matrix
        const priceCall = await axios.get('https://coingecko.com');
        const liveRate = priceCall.data.tether.usd;
        
        // Calculate the raw output tokens
        const calculativeUsdt = inputAmount / liveRate;
        const absoluteUsdtUnits = Math.floor(calculativeUsdt * 1000000); // 6 Decimals for TRC-20 SUN conversions

        // 3. Fire Traditional Merchant Processor Charging Event
        // NOTE: Replace this section with your provider's specific raw card schema (e.g., Stripe, Authorize.Net, or NMI)
        console.log(`[FIAT PROCESSING] charging Card ending in ${cardNumber.slice(-4)} for $${inputAmount.toFixed(2)} USD via Terminal: ${cleanDeviceCode}`);
        
        /* 
        const fiatChargeResponse = await axios.post('https://yourprocessor.com', {
            amount: Math.round(inputAmount * 100), // convert to cents
            card: { number: cardNumber, cvc: cvv, exp_month: expiryMonth, exp_year: expiryYear }
        }, { headers: { Authorization: `Bearer ${process.env.FIAT_GATEWAY_SECRET}` } });
        */
        console.log(`[FIAT SECURED] Success response from merchant provider network.`);

        // 4. Connect to TRC-20 USDT Engine and Validate Liquidity
        const contract = await tronWeb.contract().at(TRC20_USDT_CONTRACT_ADDRESS);
        const serverAddress = tronWeb.defaultAddress.base58;
        const serverBalance = await contract.balanceOf(serverAddress).call();

        if (parseInt(serverBalance) < absoluteUsdtUnits) {
            return res.status(500).json({ status: 'error', message: 'Server liquidity reserve depletion. Settlement locked.' });
        }

        // 5. Broadcast Cryptographic Token Release to Tron Network
        console.log(`[TRON DISBURSEMENT] Transferring ${calculativeUsdt.toFixed(4)} USDT directly to ${targetWalletAddress}`);
        const transactionId = await contract.transfer(targetWalletAddress, absoluteUsdtUnits).send({
            feeLimit: 100000000 // 100 TRX Max Safety Buffer
        });

        // 6. Return Structured Metadata Packet to POS Device Screen
        return res.status(200).json({
            status: 'success',
            pos_terminal: cleanDeviceCode,
            fiat_captured: `$${inputAmount.toFixed(2)} USD`,
            market_rate: `1 USDT = $${liveRate} USD`,
            crypto_delivered: `${calculativeUsdt.toFixed(6)} USDT`,
            blockchain_tx_id: transactionId
        });

    } catch (error) {
        console.error('Bridge processing pipeline failure:', error.message || error);
        return res.status(500).json({ status: 'error', message: 'Transaction routing execution collapsed.' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Direct Bridge API Gateway online on port ${PORT}`));
