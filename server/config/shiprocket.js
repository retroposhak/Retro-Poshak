import axios from 'axios';
import { env } from './env.js';
import { ApiError } from '../utils/ApiError.js';

const BASE_URL = 'https://apiv2.shiprocket.in/v1/external';

let token = null;
let tokenExpiry = 0;

async function getToken() {
  if (token && Date.now() < tokenExpiry) {
    return token;
  }

  if (!env.shiprocket.email || !env.shiprocket.password) {
    throw ApiError.badRequest('Shiprocket credentials not configured');
  }

  const { data } = await axios.post(`${BASE_URL}/auth/login`, {
    email: env.shiprocket.email,
    password: env.shiprocket.password,
  });

  token = data.token;
  // Token valid for 10 days (240 hours), refresh 1 day early
  tokenExpiry = Date.now() + 9 * 24 * 60 * 60 * 1000;

  return token;
}

export async function createShiprocketOrder(order, userEmail) {
  const t = await getToken();

  const payload = {
    order_id: order.orderId,
    order_date: new Date().toISOString().slice(0, 10),
    pickup_location: env.shiprocket.pickupLocation,
    billing_customer_name: order.shippingAddress.fullName,
    billing_last_name: '',
    billing_address: order.shippingAddress.line1,
    billing_address_2: order.shippingAddress.line2 || '',
    billing_city: order.shippingAddress.city,
    billing_pincode: order.shippingAddress.pincode,
    billing_state: order.shippingAddress.state,
    billing_country: 'India',
    billing_email: userEmail || 'orders@retroposhak.com',
    billing_phone: order.shippingAddress.phone,
    shipping_is_billing: true,
    order_items: order.items.map((item) => ({
      name: item.name,
      sku: `${item.product}-${item.size}-${item.colour}`.replace(/\s+/g, '-').toLowerCase(),
      units: item.quantity,
      selling_price: item.unitPrice,
    })),
    payment_method: order.paymentMethod === 'cod' ? 'COD' : 'Prepaid',
    sub_total: order.total,
    length: 10,
    breadth: 10,
    height: 2,
    weight: 0.5,
  };

  const { data } = await axios.post(`${BASE_URL}/orders/create/adhoc`, payload, {
    headers: { Authorization: `Bearer ${t}` },
  });

  return data;
}

export async function assignAWB(shipmentId) {
  const t = await getToken();

  const { data } = await axios.post(
    `${BASE_URL}/courier/assign/awb`,
    { shipment_id: shipmentId },
    { headers: { Authorization: `Bearer ${t}` } }
  );

  return data;
}

export async function trackByAWB(awbCode) {
  const t = await getToken();

  const { data } = await axios.get(`${BASE_URL}/courier/track/awb/${awbCode}`, {
    headers: { Authorization: `Bearer ${t}` },
  });

  return data;
}

export async function requestPickup(shipmentId) {
  const t = await getToken();

  const { data } = await axios.post(
    `${BASE_URL}/courier/generate/pickup`,
    { shipment_id: [shipmentId] },
    { headers: { Authorization: `Bearer ${t}` } }
  );

  return data;
}