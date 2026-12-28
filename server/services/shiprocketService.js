import { createShiprocketOrder, assignAWB, requestPickup } from '../config/shiprocket.js';
import { Order } from '../models/Order.js';
import { User } from '../models/User.js';

/**
 * Called after order confirmation, asynchronously creates Shiprocket shipment.
 * Does not block main flow; failures only logged.
 */
export async function syncOrderToShiprocket(order) {
  try {
    if (order.awbCode) {
      console.log(`[shiprocket] Order ${order.orderId} already has AWB: ${order.awbCode}`);
      return;
    }

    const user = await User.findById(order.user).select('email');
    const shiprocketOrder = await createShiprocketOrder(order, user?.email);

    if (!shiprocketOrder.shipment_id) {
      console.error(`[shiprocket] No shipment_id for order ${order.orderId}:`, shiprocketOrder);
      return;
    }

    order.shipmentId = String(shiprocketOrder.shipment_id);
    order.shiprocketOrderId = String(shiprocketOrder.order_id || '');
    await order.save();

    // Assign AWB (tracking number)
    const awbResult = await assignAWB(shiprocketOrder.shipment_id);

    if (awbResult.awb_code) {
      order.awbCode = awbResult.awb_code;
      order.courierName = awbResult.courier_name || '';
      order.trackingNumber = awbResult.awb_code; // Sync to existing trackingNumber field
      await order.save();
      console.log(`[shiprocket] AWB assigned for ${order.orderId}: ${awbResult.awb_code}`);
    } else {
      console.warn(`[shiprocket] AWB not assigned immediately for ${order.orderId}:`, awbResult);
    }

    // Request pickup (optional, can be left to Shiprocket auto-scheduling)
    try {
      await requestPickup(shiprocketOrder.shipment_id);
    } catch (e) {
      console.warn(`[shiprocket] Pickup request failed for ${order.orderId}:`, e.message);
    }
  } catch (err) {
    console.error(`[shiprocket] Sync failed for order ${order.orderId}:`, err.message);
  }
}