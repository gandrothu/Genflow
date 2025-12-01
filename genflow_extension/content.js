function isMeaningfulAttribute(name) {
  name = name.toLowerCase();
  return (
    name === 'id' ||
    name === 'class' ||
    name === 'test-id' ||
    name.startsWith('data-') ||
    name.startsWith('aria-') ||
    name === 'href' ||
    name === 'target'
  );
}

function isRemovableAttribute(name) {
  const visualAttrs = [
    'style', 'width', 'height', 'x', 'y',
    'xmlns', 'xmlns:xlink', 'viewbox', 'xml:space',
    'fill', 'stroke', 'stroke-width', 'color',
    'tabindex', 'preserveaspectratio', 'd', 'rx', 'ry',
    'cx', 'cy', 'r', 'points', 'transform', 'x1', 'y1', 'x2', 'y2'
  ];
  return visualAttrs.includes(name.toLowerCase());
}

function stripMeaninglessAttributes(node) {
  if (!(node instanceof Element)) return;
  const attrs = Array.from(node.attributes);
  for (let attr of attrs) {
    if (isRemovableAttribute(attr.name)) {
      console.log(`Removing attribute ${attr.name} from <${node.tagName.toLowerCase()}>`);
      node.removeAttribute(attr.name);
    }
  }
}

function isPurelyPresentational(tag) {
  const tags = ['script', 'style', 'meta', 'link', 'noscript', 'head', 'path', 'g'];
  return tags.includes(tag.toLowerCase());
}

function hasMeaningfulDescendant(node) {
  if (!(node instanceof Element)) return false;
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT);
  let current = walker.nextNode();
  while (current) {
    const attrs = Array.from(current.attributes);
    if (attrs.some(attr => isMeaningfulAttribute(attr.name))) {
      return true;
    }
    current = walker.nextNode();
  }
  return false;
}

function isRemovableNode(node) {
  if (!(node instanceof Element)) return false;

  const tag = node.tagName.toLowerCase();
  if (isPurelyPresentational(tag)) return true;

  const attrs = Array.from(node.attributes);

  if (attrs.length === 0) {
    return !hasMeaningfulDescendant(node);
  }

  const hasOnlyMeaninglessAttrs = attrs.every(attr => !isMeaningfulAttribute(attr.name));
  if (hasOnlyMeaninglessAttrs) {
    return !hasMeaningfulDescendant(node);
  }

  return false;
}

function cleanNode(node) {
  const children = Array.from(node.childNodes);
  for (let child of children) {
    if (child.nodeType === Node.ELEMENT_NODE) {
      cleanNode(child);

      if (isRemovableNode(child)) {
        console.log(`Removing <${child.tagName.toLowerCase()}>`);
        if (isPurelyPresentational(child.tagName)) {
          child.remove();
        } else {
          while (child.firstChild) {
            node.insertBefore(child.firstChild, child);
          }
          child.remove();
        }
      } else {
        stripMeaninglessAttributes(child);
      }
    }
  }
}

function removeComments(node) {
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_COMMENT);
  const toRemove = [];
  let current = walker.nextNode();
  while (current) {
    toRemove.push(current);
    current = walker.nextNode();
  }
  toRemove.forEach(c => c.parentNode.removeChild(c));
}

// --- Monkey patch addEventListener to capture runtime events --- //
(function () {
  const oldAdd = EventTarget.prototype.addEventListener;
  window._capturedListeners = new WeakMap();

  EventTarget.prototype.addEventListener = function (type, listener, options) {
    if (!window._capturedListeners.has(this)) {
      window._capturedListeners.set(this, new Set());
    }
    window._capturedListeners.get(this).add(type);
    return oldAdd.call(this, type, listener, options);
  };
})();

// ✅ Convert cleaned DOM into nested JSON format
function domToJson(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const trimmed = node.textContent.trim();
    return trimmed ? { text: trimmed } : null;
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const tag = node.tagName.toLowerCase();
  const attributes = {};

  for (let attr of node.attributes) {
    if (isMeaningfulAttribute(attr.name)) {
      attributes[attr.name] = attr.value;
    }
  }

  if (window._capturedListeners && window._capturedListeners.has(node)) {
    attributes["eventListeners"] = Array.from(window._capturedListeners.get(node));
  }

  const children = [];
  let textContent = "";

  for (let child of node.childNodes) {
    const childJson = domToJson(child);
    if (!childJson) continue;

    if (childJson.text) {
      textContent += (textContent ? " " : "") + childJson.text;
    } else {
      children.push(childJson);
    }
  }

  if (textContent) {
    attributes.text = textContent; // ✅ level up text
  }

  return {
    tag,
    attributes,
    children
  };
}

// MAIN
(function () {
  try {
    const parser = new DOMParser();
    const raw = document.documentElement.outerHTML;
    const doc = parser.parseFromString(raw, 'text/html');

    removeComments(doc);

    if (doc.head) doc.head.remove();

    stripMeaninglessAttributes(doc.documentElement);

    cleanNode(doc.body);

    const root = doc.body || doc.documentElement;
    const jsonDom = domToJson(root);
    console.log(jsonDom);

    const payload = {
      url: window.location.href,
      page_name: document.title,
      dom_json: jsonDom,
      device: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      vendor: navigator.vendor || "unknown"
    };

    console.log("Nested DOM JSON:", payload);

    // 🚀 Send to backend
    fetch("http://127.0.0.1:8000/api/captures/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then((res) => {
        if (!res.ok) throw new Error("Server responded with " + res.status);
        return res.json();
      })
      .then((data) => {
        alert("✅ DOM successfully captured and sent!");
        console.log("Server response:", data);
      })
      .catch((err) => {
        console.error("Error sending DOM:", err);
        alert("❌ Failed to capture DOM. Please try again later or contact admin.");
      });
  } catch (e) {
    console.error("Unexpected error:", e);
    alert("❌ Unexpected error occurred. Check console for details.");
  }
})();
