/* Contact delivery for the static GitHub Pages export.
 *
 * GitHub Pages cannot run the old Next.js API route. This form writes to a
 * private Supabase table instead: visitors may insert a message, but only the
 * owner can read messages. Connection details come from the shared public
 * configuration; no service-role or secret key belongs in this file.
 */
(function () {
  "use strict";

  var SUPABASE_URL = window.PortfolioConfig && window.PortfolioConfig.supabaseUrl || "";
  var SUPABASE_PUBLISHABLE_KEY = window.PortfolioConfig && window.PortfolioConfig.supabasePublishableKey || "";
  var wired = false;

  function field(form, name) {
    return form.querySelector('[name="' + name + '"]');
  }

  function status(form, message, kind) {
    var el = form.querySelector("[data-contact-status]");
    if (!el) {
      el = document.createElement("p");
      el.setAttribute("data-contact-status", "");
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      form.appendChild(el);
    }
    el.textContent = message;
    el.className = "contact-status " + (kind || "");
    return el;
  }

  function prepare(form) {
    if (!form.querySelector('[name="website"]')) {
      var trap = document.createElement("input");
      trap.type = "text";
      trap.name = "website";
      trap.tabIndex = -1;
      trap.autocomplete = "off";
      trap.className = "contact-honeypot";
      trap.setAttribute("aria-hidden", "true");
      trap.label = "Leave this field empty";
      form.insertBefore(trap, form.firstChild);
    }

    var limits = { name: 200, email: 320, message: 5000 };
    Object.keys(limits).forEach(function (name) {
      var input = field(form, name);
      if (!input) return;
      input.required = true;
      input.maxLength = limits[name];
    });

    if (!form.querySelector("[data-contact-status]")) {
      var note = document.createElement("p");
      note.setAttribute("data-contact-status", "");
      note.setAttribute("role", "status");
      note.setAttribute("aria-live", "polite");
      note.className = "contact-status";
      form.appendChild(note);
    }
  }

  function clearControlledInput(input) {
    if (!input) return;
    var proto = input.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    var descriptor = Object.getOwnPropertyDescriptor(proto, "value");
    if (descriptor && descriptor.set) descriptor.set.call(input, "");
    else input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function errorMessage(response, body) {
    if (response.status === 429) return "Too many messages. Please wait a little and try again.";
    if (response.status === 400 || response.status === 403) {
      return "The message could not be accepted. Check the fields and try again.";
    }
    // Do not expose PostgREST or database internals to visitors.
    return "The message could not be delivered. Please use the email link instead.";
  }

  function submit(form) {
    prepare(form);
    var name = field(form, "name");
    var email = field(form, "email");
    var message = field(form, "message");
    var website = field(form, "website");
    var button = form.querySelector('[type="submit"]');

    if (website && website.value) {
      status(form, "The message could not be delivered. Please use the email link instead.", "is-error");
      return Promise.resolve(false);
    }
    if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
      status(form, "Please complete your name, email and message.", "is-error");
      return Promise.resolve(false);
    }
    if (name.value.trim().length > 200 || email.value.trim().length > 320 || message.value.trim().length > 5000) {
      status(form, "One or more fields is too long. Please shorten your message and try again.", "is-error");
      return Promise.resolve(false);
    }
    if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
      status(form, "Contact delivery is not configured. Please use the email link instead.", "is-error");
      return Promise.resolve(false);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      status(form, "Please enter a valid email address.", "is-error");
      email.focus();
      return Promise.resolve(false);
    }

    var payload = {
      name: name.value.trim(),
      email: email.value.trim(),
      message: message.value.trim(),
      website: ""
    };
    if (button) button.disabled = true;
    status(form, "Sending your message…", "is-pending");

    return fetch(SUPABASE_URL + "/rest/v1/contact_messages", {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify(payload)
    }).then(function (response) {
      return response.text().then(function (text) {
        var body = null;
        try { body = text ? JSON.parse(text) : null; } catch (e) { body = null; }
        if (!response.ok) {
          var requestError = new Error(errorMessage(response, body));
          requestError.publicMessage = requestError.message;
          throw requestError;
        }
        // A 2xx response from PostgREST is the receipt. Do not show success
        // for an opaque/no-cors request or a timer.
        clearControlledInput(name);
        clearControlledInput(email);
        clearControlledInput(message);
        var config = window.PortfolioConfig && window.PortfolioConfig.cachedConfig(false);
        var successMessage = config && config.contactSuccessMessage || "Message received — thank you. I'll be in touch soon.";
        status(form, successMessage, "is-success");
        return true;
      });
    }).catch(function (error) {
      var message = error && error.publicMessage || "The message could not be delivered. Please use the email link instead.";
      status(form, message, "is-error");
      return false;
    }).then(function (result) {
      if (button) button.disabled = false;
      return result;
    });
  }

  function init() {
    if (wired) return;
    wired = true;
    // Capture before React's delegated submit handler. This replaces the old
    // native iframe submit + timed success behavior without editing generated
    // Next.js chunks.
    document.addEventListener("submit", function (event) {
      var form = event.target;
      if (!form || !form.matches || !form.matches("#contact form, form[data-portfolio-contact]")) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      submit(form);
    }, true);

    document.querySelectorAll("#contact form, form[data-portfolio-contact]").forEach(prepare);
  }

  window.PortfolioContact = { init: init, submit: submit };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
