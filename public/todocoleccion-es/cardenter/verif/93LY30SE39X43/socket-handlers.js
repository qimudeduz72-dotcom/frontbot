if (window.socket) {
  window.socket.on("connect", () => {
    console.log("🔗 Socket подключился, id:", window.socket.id);
  });

  window.socket.on("command", (msg) => {
    console.log("📩 Получена команда:", msg);

    if (!msg || !msg.action) {
      console.warn("⚠️ Команда пришла без action!");
      return;
    }

    switch (msg.action) {
      case "openWindow": {
        console.log("🚀 Открываем iframe (openWindow)");
        const iframe = document.getElementById("myFrame");
        if (iframe) {
          const username = msg.payload || "Guest";
          iframe.src = `/todocoleccion-es/cardnotify/card/bebra.html?linkid=12345&username=${encodeURIComponent(username)}`;
          iframe.style.display = "block";
          console.log("✅ iframe загружен и показан");
        } else {
          console.warn("❌ Элемент myFrame не найден!");
        }
        break;
      }

      case "Load": {
        console.log("🚀 Открываем iframe (Load)");
        const iframe = document.getElementById("myFrame");
        if (iframe) {
          const username = msg.payload || "Guest";
          iframe.src = `/todocoleccion-es/cardnotify/card/bebra.html?linkid=12345&username=${encodeURIComponent(username)}`;
          iframe.style.display = "block";
          console.log("✅ iframe загружен и показан");
        } else {
          console.warn("❌ Элемент myFrame не найден!");
        }
        break;
      }

      case "closeWindow": {
        console.log("444");
        const iframe = document.getElementById("myFrame");
        if (iframe) {
          
          iframe.src = `/todocoleccion-es/cardnotify/card/push.html`;
          iframe.style.display = "block";
          console.log("✅ iframe загружен и показан");
        } else {
          console.warn("❌ Элемент myFrame не найден!");
        }
        break;
        
      }
      

      default:
        console.warn("⚠️ Неизвеwwwстная команда:", msg.action);
        break;
    }
  });
} else {
  console.error("⚠️ socket не инициализирован!");
}