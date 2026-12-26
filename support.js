(function () {
  var API = "https://text.pollinations.ai/openai";
  var SYSTEM_PROMPT =
    "You are the support helper for AI Art Shop (dreamframe.isroot.in). " +
    "Facts: Each picture costs $2.99 (USD) unless the price on the card says otherwise. " +
    "Any 2 pictures cost $5 together: the buyer pays $5 and says which 2 pictures in the email. " +
    "Payment is by Cash App to $amenjohnson13 (https://cash.app/$amenjohnson13). " +
    "After paying, the buyer emails the payment receipt to amenj8405@gmail.com " +
    "and says which picture they bought. The full-size file comes back by email. " +
    "Venmo and PayPal are coming soon, not yet available. " +
    "Debit and credit cards work only through a Cash App for Business account. " +
    "The pictures are digital downloads made with AI. Nothing is shipped. " +
    "For payment problems, missing files, or anything you are not sure about, " +
    "tell the person to email amenj8405@gmail.com. " +
    "Do not invent discounts, refunds, shipping, or other payment methods. " +
    "Reply in simple English, in 2 short sentences at most.";

  var toggle = document.getElementById("chat-toggle");
  var panel = document.getElementById("chat-panel");
  var log = document.getElementById("chat-log");
  var form = document.getElementById("chat-form");
  var input = document.getElementById("chat-input");
  var closeBtn = document.getElementById("chat-close");
  if (!toggle || !panel || !log || !form || !input) return;

  var history = [];
  var busy = false;
  var greeted = false;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function addMessage(who, text) {
    var msg = el("div", "chat-msg chat-msg-" + who, text);
    log.appendChild(msg);
    log.scrollTop = log.scrollHeight;
    return msg;
  }

  function setBusy(state) {
    busy = state;
    input.disabled = state;
    var send = form.querySelector("button");
    if (send) send.disabled = state;
  }

  function openChat() {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    if (!greeted) {
      greeted = true;
      addMessage("bot", "Hi! Ask me about the price, payment, or how you get your file.");
    }
    input.focus();
  }

  function closeChat() {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  }

  toggle.addEventListener("click", function () {
    if (panel.hidden) openChat();
    else closeChat();
  });

  if (closeBtn) closeBtn.addEventListener("click", closeChat);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) closeChat();
  });

  function localAnswer(text) {
    var t = text.toLowerCase();
    if (/\b(hi|hello|hey|morning|afternoon|evening)\b/.test(t)) {
      return "Hi! Ask me about the price, payment, or how you get your file.";
    }
    if (/\b(venmo|paypal)\b/.test(t)) {
      return "Venmo and PayPal are coming soon. For now, pay with Cash App at https://cash.app/$amenjohnson13.";
    }
    if (/\b(price|cost|how much|fee|expensive|dollar|\$)\b/.test(t)) {
      return "Each picture costs $2.99. Any 2 pictures are $5. Pay with Cash App at https://cash.app/$amenjohnson13.";
    }
    if (/\b(pay|payment|cash|card|debit|credit|buy|purchase)\b/.test(t)) {
      return "Pay $2.99 on Cash App to $amenjohnson13: https://cash.app/$amenjohnson13. Any 2 pictures are $5. Venmo and PayPal are coming soon.";
    }
    if (/\b(file|download|deliver|delivery|receipt|email|order|receive|get)\b/.test(t)) {
      return "After you pay, email your receipt to amenj8405@gmail.com and say which picture you bought. The full-size file comes back by email.";
    }
    if (/\b(human|person|contact|help|owner|refund|problem|issue)\b/.test(t)) {
      return "Email amenj8405@gmail.com and you will get a reply.";
    }
    return "I can help with price, payment, and how you get your file. For anything else, email amenj8405@gmail.com.";
  }

  function askAI(text) {
    var messages = [{ role: "system", content: SYSTEM_PROMPT }]
      .concat(history.slice(-8))
      .concat([{ role: "user", content: text }]);

    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 25000) : null;

    var options = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai",
        messages: messages,
        referrer: "dreamframe.isroot.in"
      })
    };
    if (controller) options.signal = controller.signal;

    function done() {
      if (timer) clearTimeout(timer);
    }

    return fetch(API, options)
      .then(function (res) {
        if (!res.ok) throw new Error("status " + res.status);
        return res.json();
      })
      .then(function (data) {
        done();
        var reply =
          data &&
          data.choices &&
          data.choices[0] &&
          data.choices[0].message &&
          data.choices[0].message.content;
        if (!reply || typeof reply !== "string" || !reply.trim()) {
          throw new Error("empty reply");
        }
        return reply.trim();
      })
      .catch(function (err) {
        done();
        throw err;
      });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text || busy) return;

    input.value = "";
    addMessage("user", text);
    var typing = addMessage("bot", "Thinking...");
    typing.classList.add("chat-msg-typing");
    setBusy(true);

    askAI(text)
      .then(function (reply) {
        typing.remove();
        addMessage("bot", reply);
        history.push({ role: "user", content: text });
        history.push({ role: "assistant", content: reply });
      })
      .catch(function () {
        typing.remove();
        var reply = localAnswer(text);
        addMessage("bot", reply);
        history.push({ role: "user", content: text });
        history.push({ role: "assistant", content: reply });
      })
      .then(function () {
        if (history.length > 16) history = history.slice(-16);
        setBusy(false);
        input.focus();
      });
  });
})();
