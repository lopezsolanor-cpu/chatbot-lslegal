(() => {
  let root = document.getElementById("lslegal-chatbot");

  if (!root) {
    root = document.createElement("div");
    root.id = "lslegal-chatbot";
    document.body.appendChild(root);
  }

  root.innerHTML = `
    <button id="ls-chat-toggle" style="
      position:fixed;
      right:20px;
      bottom:20px;
      z-index:9999;
      border:none;
      border-radius:999px;
      padding:14px 18px;
      cursor:pointer;
      background:#111;
      color:#fff;
      font-weight:600;
      box-shadow:0 8px 24px rgba(0,0,0,.2);
    ">
      Chat LS Legal
    </button>

    <div id="ls-chat-panel" style="
      display:none;
      position:fixed;
      right:20px;
      bottom:80px;
      z-index:9999;
      width:360px;
      max-width:calc(100vw - 40px);
      height:520px;
      background:#fff;
      border-radius:16px;
      box-shadow:0 12px 40px rgba(0,0,0,.2);
      overflow:hidden;
      border:1px solid #ddd;
      font-family:Arial,sans-serif;
    ">
      <div style="padding:14px 16px;background:#111;color:#fff;font-weight:700;">
        LS Legal
      </div>
      <div id="ls-chat-messages" style="
        height:390px;
        overflow:auto;
        padding:16px;
        background:#fafafa;
      "></div>
      <div style="
        display:flex;
        gap:8px;
        padding:12px;
        border-top:1px solid #eee;
        background:#fff;
      ">
        <input
          id="ls-chat-input"
          placeholder="Escribe tu consulta..."
          style="
            flex:1;
            padding:10px 12px;
            border:1px solid #ccc;
            border-radius:10px;
          "
        />
        <button id="ls-chat-send" style="
          border:none;
          border-radius:10px;
          padding:10px 14px;
          background:#111;
          color:#fff;
          cursor:pointer;
        ">
          Enviar
        </button>
      </div>
    </div>
  `;

  const toggle = document.getElementById("ls-chat-toggle");
  const panel = document.getElementById("ls-chat-panel");
  const messages = document.getElementById("ls-chat-messages");
  const input = document.getElementById("ls-chat-input");
  const send = document.getElementById("ls-chat-send");

  const conversationId = crypto.randomUUID();

  function addMessage(text, who = "bot") {
    const wrapper = document.createElement("div");
    wrapper.style.marginBottom = "12px";
    wrapper.style.display = "flex";
    wrapper.style.justifyContent = who === "user" ? "flex-end" : "flex-start";

    const bubble = document.createElement("div");
    bubble.style.maxWidth = "80%";
    bubble.style.padding = "10px 12px";
    bubble.style.borderRadius = "12px";
    bubble.style.whiteSpace = "pre-wrap";
    bubble.style.background = who === "user" ? "#111" : "#fff";
    bubble.style.color = who === "user" ? "#fff" : "#222";
    bubble.style.border = who === "user" ? "none" : "1px solid #e5e5e5";
    bubble.textContent = text;

    wrapper.appendChild(bubble);
    messages.appendChild(wrapper);
    messages.scrollTop = messages.scrollHeight;
  }

  async function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    addMessage(text, "user");
    input.value = "";

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          conversationId
        })
      });

      const data = await res.json();
      addMessage(data.reply || "No he podido responder.");
    } catch (e) {
      addMessage("Ha habido un error. Puedes contactar por teléfono o email.");
    }
  }

  toggle.addEventListener("click", () => {
    panel.style.display = panel.style.display === "none" ? "block" : "none";

    if (!messages.dataset.started) {
      addMessage("Hola, soy el asistente virtual de LS Legal. Puedo orientarte de forma inicial y recoger tu consulta para que el despacho te contacte.");
      messages.dataset.started = "true";
    }
  });

  send.addEventListener("click", sendMessage);

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
  });
})();