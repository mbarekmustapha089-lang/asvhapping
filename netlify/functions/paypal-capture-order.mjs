import { connectStore, json, readBody, paypalToken } from "./_shared/paypal.mjs";

export async function handler(event) {
  if (event.httpMethod !== "POST") return json(405,{error:"Method not allowed"});
  const body=readBody(event);
  const paypalOrderId=String(body?.orderId||"");
  if (!paypalOrderId || !/^[A-Z0-9-]{8,40}$/i.test(paypalOrderId)) return json(400,{error:"Invalid PayPal order reference."});
  try {
    const store=connectStore(event);
    const pending=await store.get("pending-"+paypalOrderId,{type:"json"});
    if (!pending) return json(404,{error:"This payment session was not found or has expired."});
    const token=await paypalToken();
    const response=await fetch("https://api-m.paypal.com/v2/checkout/orders/"+encodeURIComponent(paypalOrderId)+"/capture",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"}});
    const result=await response.json();
    if (!response.ok || result.status!=="COMPLETED") return json(402,{error:result.message||"PayPal has not confirmed the payment. No order was recorded."});
    const paidAmount=result.purchase_units?.[0]?.payments?.captures?.[0]?.amount;
    if (paidAmount?.currency_code!=="EUR" || Number(paidAmount?.value)!==Number(pending.total)) return json(409,{error:"The captured payment amount does not match the order. Please contact the shop."});
    const orderId="ASV-"+Date.now().toString(36).toUpperCase()+"-"+Math.random().toString(36).slice(2,6).toUpperCase();
    const order={orderId,timestamp:new Date().toISOString(),items:pending.items,grandTotal:pending.total,deliveryMethod:pending.deliveryMethod,paymentMethod:result.payment_source?.card?"Kreditkarte (PayPal)":"PayPal",status:"neu",customerEmail:result.payer?.email_address||"",cardHolder:[result.payer?.name?.given_name,result.payer?.name?.surname].filter(Boolean).join(" ")||"PayPal-Kunde",paypalOrderId,paymentStatus:"COMPLETED",shippingAddress:result.purchase_units?.[0]?.shipping?.address||null};
    const orders=await store.get("orders",{type:"json"})||[];
    orders.unshift(order);
    await store.setJSON("orders",orders);
    await store.delete("pending-"+paypalOrderId);
    return json(200,{ok:true,orderId});
  } catch (error) {
    console.error("PayPal capture:",error);
    return json(500,{error:error.message||"Could not verify the PayPal payment."});
  }
}
