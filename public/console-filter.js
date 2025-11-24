// Console error filter - Chrome extension errorlarini yashirish
(function () {
  const originalError = console.error;
  const originalWarn = console.warn;

  console.error = function (...args) {
    const message = args.join(" ");
    if (
      message.includes("chrome-extension") ||
      message.includes("ERR_FILE_NOT_FOUND") ||
      message.includes("extensionState.js") ||
      message.includes("heuristicsReDefinitions.js")
    ) {
      return; // Chrome extension errorlarini ignore qilish
    }
    originalError.apply(console, args);
  };

  console.warn = function (...args) {
    const message = args.join(" ");
    if (message.includes("chrome-extension")) {
      return; // Chrome extension warning'larni ignore qilish
    }
    originalWarn.apply(console, args);
  };
})();
