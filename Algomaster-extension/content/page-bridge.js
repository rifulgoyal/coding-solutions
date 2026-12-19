(() => {
  if (window.__pushCodeSolutionsBridge) return;
  window.__pushCodeSolutionsBridge = true;
  const SOURCE = "push-code-solutions";
  const ENDPOINT = "/api/v1/coding-practice/submit";

  function publish(requestBody, response) {
    window.postMessage({
      source: SOURCE,
      type: "algomaster-submission-result",
      requestBody,
      response
    }, window.location.origin);
  }

  const originalFetch = window.fetch;
  window.fetch = async function (...args) {
    const input = args[0];
    const options = args[1] || {};
    const request = input instanceof Request ? input : null;
    const url = typeof input === "string" ? input : input?.url;
    const method = (options.method || request?.method || "GET").toUpperCase();
    const bodyPromise = typeof options.body === "string"
      ? Promise.resolve(options.body)
      : request ? request.clone().text() : Promise.resolve("");
    const response = await originalFetch.apply(this, args);

    if (url?.includes(ENDPOINT) && method === "POST") {
      Promise.all([bodyPromise, response.clone().json()])
        .then(([body, result]) => publish(body, result))
        .catch(error => console.warn("[Push-code-Solutions] Could not read submission response", error));
    }
    return response;
  };

  const XHR = window.XMLHttpRequest;
  const originalOpen = XHR.prototype.open;
  const originalSend = XHR.prototype.send;
  XHR.prototype.open = function (method, url, ...rest) {
    this.__pcsMethod = String(method).toUpperCase();
    this.__pcsUrl = String(url);
    return originalOpen.call(this, method, url, ...rest);
  };
  XHR.prototype.send = function (body) {
    if (this.__pcsMethod === "POST" && this.__pcsUrl?.includes(ENDPOINT)) {
      this.addEventListener("load", () => {
        try { publish(typeof body === "string" ? body : "", JSON.parse(this.responseText)); }
        catch (error) { console.warn("[Push-code-Solutions] Could not read XHR submission response", error); }
      }, { once: true });
    }
    return originalSend.call(this, body);
  };

  console.info("[Push-code-Solutions] AlgoMaster MAIN-world network bridge active.");
})();
