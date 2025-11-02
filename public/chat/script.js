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
  });

  // Слушаем входящие сообщения
  socket.on("OnMessage", function(data) {
    if(data.from === socket.id) return;
    generate_message(data.text, "user");
    
    // Уведомляем родителя о новом сообщении
    notifyParentNewMessage();
    unreadCount++;
  });

  // ❌ УДАЛЕНА функция showUnreadDot() - она теперь на родителе
  // ❌ УДАЛЕНА функция hideUnreadDot() - она теперь на родителе

  // Отправка сообщения
  $("#chat-submit").click(function(e) {
    e.preventDefault();
    var msg = $("#chat-input").val(); 
    if(msg.trim() === '') return;

    generate_message(msg, "self");
    socket.emit("OnMessage", { text: msg }); 
    $("#chat-input").val(""); 
  });

  // Генерация сообщений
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

  // Сохраняем сообщение
  function saveMessage(message) {
    let messages = JSON.parse(localStorage.getItem("chat_messages")) || [];
    messages.push(message);
    localStorage.setItem("chat_messages", JSON.stringify(messages));
  }

  // Загружаем сообщения при обновлении страницы
  function loadMessages() {
    let messages = JSON.parse(localStorage.getItem("chat_messages")) || [];
    messages.forEach(m => {
      if (m.img) {
        generate_image(m.img, m.type, false);
      } else {
        generate_message(m.text, m.type, false);
      }
    });
  }

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.style.display = 'none';
  document.body.appendChild(fileInput);

  // Кнопка фото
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
        let { width, height } = img;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(resolve, 'image/jpeg', quality);
      };
      
      img.src = URL.createObjectURL(file);
      console.log(file);
    });
  } 

  function generate_image(imgSrc, type, save = true) {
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

    // Сохраняем картинку в localStorage
    if (save) {
      saveMessage({ img: imgSrc, type });
    }
  }

  // Обработчик выбора файла
  fileInput.addEventListener('change', async function(e) {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    
    console.log('Оригинал:', file.size, 'байт');
    
    const compressedFile = await compressImage(file, 800, 0.8);
    console.log('Сжато:', compressedFile.size, 'байт');
    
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
    
    const imgSrc = `/uploads/${data.filename}`;
    generate_image(imgSrc, "user");
    
    // Уведомляем родителя о новой картинке
    notifyParentNewMessage();
  });

  // ✅ Кнопка закрытия - отправляем сообщение родителю
  $(".chat-box-toggle").click(function() {
    window.parent.postMessage('closeChat', '*');
  });

  // ✅ Функция уведомления родителя о новом сообщении
  function notifyParentNewMessage() {
    window.parent.postMessage('newMessage', '*');
  }

});