import { randomUUID } from "node:crypto";
import { connectStore, json, readBody, paypalToken } from "./_shared/paypal.mjs";

export async function handler(event) {
  if (event.httpMethod !== "POST") return json(405,{error:"Method not allowed"});
  const body=readBody(event);
  if (!body || !Array.isArray(body.items) || !body.items.length) return json(400,{error:"Your cart is empty or invalid."});
  try {
    const store=connectStore(event);
    const products=await store.get("products",{type:"json"});
    if (!Array.isArray(products) || !products.length) return json(503,{error:"The shop catalogue has not been synced yet. Please sign in to the shop admin once, then try again."});
    const deliveryMethod=body.deliveryMethod==="shipping"?"shipping":"pickup";
    const items=[];
    let subtotal=0;
    for (const raw of body.items) {
      const product=products.find(p=>p.id===raw.productId);
      if (!product) return json(400,{error:"An item in your cart is no longer available. Please refresh the shop."});
      const size=(product.sizes||[]).find(s=>s.size===raw.selectedSize && s.available!==false);
      const color=(product.colors||[]).find(c=>c.id===raw.selectedColor?.id);
      const quantity=Number(raw.quantity);
      if (!size || !color || !Number.isInteger(quantity) || quantity<1 || quantity>20) return json(400,{error:"Please check the size, colour and quantity of each item."});
      const unitPrice=Number(size.price ?? (size.isKids ? (product.kidsPrice ?? product.price) : (product.adultPrice ?? product.price)));
      if (!Number.isFinite(unitPrice) || unitPrice<0) return json(400,{error:"Invalid product price."});
      const customization=raw.customization||{};
      const playerName=String(customization.playerName||"").trim().slice(0,30);
      const playerNumber=String(customization.playerNumber||"").trim().slice(0,3);
      const initials=String(customization.initials||"").trim().slice(0,8);
      const customizationFee=(playerName?4.50:0)+(playerNumber?5.00:0)+(initials?2.90:0);
      const item={id:String(raw.id||randomUUID()),productId:product.id,productName:product.name,selectedColor:color,selectedSize:size.size,customization:{includeClubLogo:!!customization.includeClubLogo,includeBackClubName:!!customization.includeBackClubName,playerName,playerNumber,initials},unitPrice,quantity,customizationFee};
      items.push(item);
      subtotal+=(unitPrice+customizationFee)*quantity;
    }
    const shippingCost=deliveryMethod==="pickup"?0:(subtotal>=50?0:4.90);
    const total=Number((subtotal+shippingCost).toFixed(2));
    const token=await paypalToken();
    const base=(process.env.URL||"").replace(/\/$/,"");
    if (!base) return json(503,{error:"Netlify site URL is not configured for PayPal return links."});
    const response=await fetch("https://api-m.paypal.com/v2/checkout/orders",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({intent:"CAPTURE",purchase_units:[{amount:{currency_code:"EUR",value:total.toFixed(2)},description:"ASV Happing Vereinsshop"}],application_context:{brand_name:"ASV Happing",user_action:"PAY_NOW",shipping_preference:deliveryMethod==="shipping"?"GET_FROM_FILE":"NO_SHIPPING",return_url:base+"/?paypal=success",cancel_url:base+"/?paypal=cancel"}})});
    const result=await response.json();
    if (!response.ok || !result.id) return json(502,{error:result.message||"PayPal could not create the payment."});
    await store.setJSON("pending-"+result.id,{paypalOrderId:result.id,items,deliveryMethod,subtotal:Number(subtotal.toFixed(2)),shippingCost,total,createdAt:new Date().toISOString()});
    const approval=result.links?.find(link=>link.rel==="approve")?.href;
    if (!approval) return json(502,{error:"PayPal did not return an approval link."});
    return json(200,{approvalUrl:approval,orderId:result.id});
  } catch (error) {
    console.error("PayPal create order:",error);
    return json(500,{error:error.message||"Could not start PayPal checkout."});
  }
}
