  const socket = io({
    transports: ["websocket"],
    query: { linkid }  
  });

$("#chat-submit").click(function(e) {
  e.preventDefault();
  const msg = $("#chat-input").val();
  if(!msg.trim()) return;

  socket.emit("chat message", { id: socket.id, text: msg });
  generate_message(msg, 'self');
});

socket.on("chat message", ({ id, text }) => {
  generate_message(`${id}: ${text}`, 'user');
});
