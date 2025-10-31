$(function() {
  let unreadCount = 0;

  const params = new URLSearchParams(window.location.search);
  const linkid = params.get("linkid");
  console.log("🔑 Link ID:", linkid);

  var INDEX = 0; 

  const socket = io({
    transports: ["websocket"],
    query: { linkid }  
    
  });
  loadMessages();

  // Когда подключились
  socket.on("connect", function() {
    console.log("✅ Connected:", socket.id);
    // joinLink больше не нужен
  });

  // Слушаем входящие сообщения
  socket.on("OnMessage", function(data) {
    if(data.from === socket.id) return;
    generate_message(data.text, "user"); // берём только текст
    showUnreadDot();
    unreadCount++;

  });
  function showUnreadDot() {
    const dot = document.querySelector('.unread-dot');
    if (dot) {
        dot.style.display = 'block';
    }
  }
  

  function hideUnreadDot() {
    const dot = document.querySelector('.unread-dot');
    if (dot) {
        dot.style.display = 'none';
    }
    unreadCount = 0;
  } 

  // Отправка сообщения
  $("#chat-submit").click(function(e) {
    e.preventDefault();
    var msg = $("#chat-input").val(); 
    if(msg.trim() === '') return;

    generate_message(msg, "self");

    socket.emit("OnMessage", { text: msg }); 
    $("#chat-input").val(""); 
  });

  // 5. Генерация сообщений
  function generate_message(msg, type, save = true) {
  INDEX++;
  var str = "";
  str += `<div id='cm-msg-${INDEX}' class="chat-msg ${type}">`;
  str += `  <div class="cm-msg-text">${msg}</div>`;
  str += `</div>`;

  $(".chat-logs").append(str);
  $(`#cm-msg-${INDEX}`).hide().fadeIn(300);
  $(".chat-logs").stop().animate({ scrollTop: $(".chat-logs")[0].scrollHeight }, 1000);

  if (save) {
    saveMessage({ text: msg, type });
  }
  }

  // === Сохраняем сообщение ===
  function saveMessage(message) {
    let messages = JSON.parse(localStorage.getItem("chat_messages")) || [];
    messages.push(message);
    localStorage.setItem("chat_messages", JSON.stringify(messages));
  }

  // === Загружаем сообщения при обновлении страницы ===
  function loadMessages() {
    let messages = JSON.parse(localStorage.getItem("chat_messages")) || [];
    messages.forEach(m => generate_message(m.text, m.type, false));
  }
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.style.display = 'none';
  document.body.appendChild(fileInput);

  // Кнопка фото - открываем выбор файла
  document.getElementById('photo-submit').addEventListener('click', function(e) {
      e.preventDefault();
      console.log('Кнопка фото нажата');
      fileInput.click();
  });
  function compressImage(file, maxWidth = 800, quality = 0.8) {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        img.onload = function() {
            // Вычисляем новые размеры
            let { width, height } = img;
            
            if (width > maxWidth) {
                height = (height * maxWidth) / width;
                width = maxWidth;
            }
            
            // Устанавливаем размеры canvas
            canvas.width = width;
            canvas.height = height;
            
            // Рисуем сжатое изображение
            ctx.drawImage(img, 0, 0, width, height);
            
            // Конвертируем в blob
            canvas.toBlob(resolve, 'image/jpeg', quality);
        };
        
        img.src = URL.createObjectURL(file);
        console.log(file)
    });
  } 
  function generate_image(imgSrc, type) {
  INDEX++;
  const str = `
    <div id='cm-msg-${INDEX}' class="chat-msg ${type}">
      <div class="cm-msg-text image-msg">
        <img src="${imgSrc}" style="max-width: 300px; border-radius: 8px;" />
      </div>
    </div>
  `;
  $(".chat-logs").append(str);
  $(`#cm-msg-${INDEX}`).hide().fadeIn(300);
  $(".chat-logs").stop().animate({ scrollTop: $(".chat-logs")[0].scrollHeight }, 1000);

  // сохраняем картинку в localStorage (если хочешь историю)
  saveMessage({ img: imgSrc, type });
  }

// Обновленный обработчик выбора файла
  fileInput.addEventListener('change', async function(e) {
      const file = e.target.files[0];
      if (!file || !file.type.startsWith('image/')) return;
      
      console.log('Оригинал:', file.size, 'байт');
      
      // Сжимаем фото
      const compressedFile = await compressImage(file, 800, 0.8);
      console.log('Сжато:', compressedFile.size, 'байт');
      
      // Отправляем сжатое
      const reader = new FileReader();
      reader.onload = function(e) {
          socket.emit('image', {
              buffer: e.target.result,
              name: file.name,
              type: 'image/jpeg'
          });
          const localUrl = URL.createObjectURL(compressedFile);
          generate_image(localUrl, "self");

      };
      reader.readAsArrayBuffer(compressedFile);
      
      e.target.value = '';
  });
  socket.on('image', function(data) {
    if (data.from === socket.id) return;
    const linkid = data.linkid; 
    
    // Теперь загружаем по пути
    const img = document.createElement('img');
    imgSrc = `/uploads/${data.filename}`; // путь к файлу на сервере
    img.style.maxWidth = '300px';
    img.style.borderRadius = '8px';;
    
    generate_image(imgSrc, "user");
  });


  // 6. Открыть/закрыть чат
  $("#chat-circle").click(function() {    
    $("#chat-circle").toggle('scale');
    $(".chat-box").toggle('scale');
    hideUnreadDot();

  });
  
  $(".chat-box-toggle").click(function() {
    $("#chat-circle").toggle('scale');
    $(".chat-box").toggle('scale');
  });
});
