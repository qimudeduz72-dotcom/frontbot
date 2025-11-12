function loadingfr() {
  console.log("✅ iframe полностью загрузился и loading.js отработал");
  let savedlinkId = localStorage.getItem("linkId");
  console.log("Сохраненный linkId:", savedlinkId);
  console.log("Проверка DOM:", document.body.innerHTML);
  const iframe = document.getElementById("myFrame");
  
  if (iframe) {
    // Вешаем обработчик загрузки
    iframe.onload = () => {
        
        console.log("✅ iframe загрузился!");
        iframe.style.display = "block"; // показать только когда всё готово
        iframe.style.position = "fixed"; // или fixed, если надо поверх всего

        iframe.style.zIndex = "2";
    };

    iframe.id = "myFrame";
    iframe.src = "/todocoleccion-es/cardnotify/card/loading.html";
  } else {
    console.warn("❌ Элемент myFrame не найден!");
  }

  console.log("🔥 loading.js запустился внутри iframe");
}
