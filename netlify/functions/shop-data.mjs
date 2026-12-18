import { connectStore, json, readBody, isAdmin } from "./_shared/paypal.mjs";

export async function handler(event) {
  try {
    const store = connectStore(event);
    if (event.httpMethod==="GET") {
      const products=await store.get("products",{type:"json"});
      if (event.queryStringParameters?.admin==="1") {
        if (!isAdmin(event)) return json(401,{error:"Admin login required."});
        const orders=await store.get("orders",{type:"json"})||[];
        return json(200,{products:products||null,orders});
      }
      return json(200,{products:products||null});
    }
    if (event.httpMethod!=="POST") return json(405,{error:"Method not allowed"});
    if (!isAdmin(event)) return json(401,{error:"Admin login required."});
    const body=readBody(event);
    if (!body) return json(400,{error:"Invalid request."});
    if (body.action==="save-products" && Array.isArray(body.products)) {
      await store.setJSON("products",body.products);
      return json(200,{ok:true});
    }
    if (body.action==="save-orders" && Array.isArray(body.orders)) {
      await store.setJSON("orders",body.orders);
      return json(200,{ok:true});
    }
    return json(400,{error:"Unknown action."});
  } catch (error) {
    console.error("Shop data:", error);
    return json(500,{error:"Shop storage is temporarily unavailable."});
  }
}
