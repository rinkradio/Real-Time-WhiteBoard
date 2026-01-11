import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

// Random color per user — simple and effective
const colors = ["red", "blue", "green", "purple", "orange", "brown", "black"];
const userColor = colors[Math.floor(Math.random() * colors.length)];

const getNormalizedCoords = (e, canvas) => {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) / rect.width,
    y: (e.clientY - rect.top) / rect.height,
  };
};

function App() {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const roomId = "room1"; // change if you want different rooms

  useEffect(() => {
    socket.emit("join-room", roomId);

    const canvas = canvasRef.current;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    socket.on("drawing", ({ x, y, color }) => {
      const ctx = canvas.getContext("2d");
      const actualX = x * canvas.width;
      const actualY = y * canvas.height;

      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.strokeStyle = color;

      ctx.lineTo(actualX, actualY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(actualX, actualY);
    });
  }, []);

  const startDrawing = (e) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const draw = (e) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const { x, y } = getNormalizedCoords(e, canvas);
    const actualX = x * canvas.width;
    const actualY = y * canvas.height;

    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = userColor;

    ctx.lineTo(actualX, actualY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(actualX, actualY);

    socket.emit("drawing", { roomId, x, y, color: userColor });
  };

  return (
    <canvas
      ref={canvasRef}
      onMouseDown={startDrawing}
      onMouseUp={stopDrawing}
      onMouseMove={draw}
      onMouseLeave={stopDrawing}
      style={{ display: "block" }}
    />
  );
}

export default App;
