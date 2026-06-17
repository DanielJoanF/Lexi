export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Alamat target layanan di GCP Cloud Run
    const FRONTEND_URL = "https://lexi-frontend-471273554606.asia-southeast2.run.app";
    const BACKEND_URL = "https://lexi-backend-471273554606.asia-southeast2.run.app";
    
    // Tentukan target berdasarkan path (jika dimulai dengan /api/ arahkan ke backend, selain itu ke frontend)
    let targetBaseUrl;
    if (url.pathname.startsWith("/api/")) {
      targetBaseUrl = BACKEND_URL;
    } else {
      targetBaseUrl = FRONTEND_URL;
    }
    
    const targetUrl = new URL(url.pathname + url.search, targetBaseUrl);
    
    // Duplikasi request headers dan perbarui Host header agar sesuai dengan GCP Cloud Run
    const newHeaders = new Headers(request.headers);
    newHeaders.set("Host", targetUrl.hostname);
    
    // Teruskan request ke GCP Cloud Run
    try {
      const response = await fetch(targetUrl.toString(), {
        method: request.method,
        headers: newHeaders,
        body: request.body,
        redirect: "manual"
      });
      
      return response;
    } catch (error) {
      return new Response(`Proxy Error: ${error.message}`, { status: 502 });
    }
  }
};
